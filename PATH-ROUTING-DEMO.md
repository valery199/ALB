# Path-Based Routing Demo — One Target Group (Console Only)

**Add-on lab** — complete **after** the main ALB lab (`STUDENT-GUIDE.md`).

This demo uses **one target group only** (`student-<lastname>-alb-tg`) with both EC2 instances. You add **multiple path rules** that all forward to that **same** target group. Unknown paths return a custom **404** from the ALB.

You will **not** create new instances or new target groups.

---

## Prerequisites (from Lab 1)

| Resource | Name |
|----------|------|
| Load balancer | `student-<lastname>-alb` (State: **active**) |
| Target group | `student-<lastname>-alb-tg` (**one** group, both instances **healthy**) |
| EC2 instances | `student-<lastname>-alb-web-1`, `student-<lastname>-alb-web-2` |
| Apache | Running on both instances |

---

## What You Will Build

| URL | Action | Backend |
|-----|--------|---------|
| `http://<ALB-DNS>/shop` | Path rule → **same** target group | web-1 or web-2 (round-robin) |
| `http://<ALB-DNS>/support` | Path rule → **same** target group | web-1 or web-2 (round-robin) |
| `http://<ALB-DNS>/` or any other path | Default rule → fixed response | ALB only (no EC2) |

### Architecture — one target group, multiple paths

```
                         ┌─ /shop*    ──┐
Internet → ALB :80 ──────┼─ /support* ──┼──► student-xxx-alb-tg (ONE group)
                         │                │         ├─► web-1
                         └─ Default       │         └─► web-2
                            (404 fixed)   └── (not matched)
```

**Teaching point:** Different URL paths can share **one** target group. The ALB picks a healthy instance from that single group.

---

## Step 1 — Add Pages on Both Servers

SSH into **web-1** and **web-2**. Run **both** blocks on **each** instance.

### `/shop` page

```bash
sudo mkdir -p /var/www/html/shop
sudo tee /var/www/html/shop/index.html > /dev/null <<'EOF'
<!DOCTYPE html>
<html>
<body style="font-family:Arial;text-align:center;margin-top:80px;">
  <h1>Shop Page</h1>
  <p>Path: /shop</p>
  <p>One target group — load balanced</p>
</body>
</html>
EOF

curl localhost/shop
```

### `/support` page

```bash
sudo mkdir -p /var/www/html/support
sudo tee /var/www/html/support/index.html > /dev/null <<'EOF'
<!DOCTYPE html>
<html>
<body style="font-family:Arial;text-align:center;margin-top:80px;">
  <h1>Support Page</h1>
  <p>Path: /support</p>
  <p>Same target group as /shop</p>
</body>
</html>
EOF

curl localhost/support
```

---

## Step 2 — Open Listener Rules

1. **EC2** → **Load Balancers** → `student-<lastname>-alb`
2. Tab **Listeners and rules** → select **HTTP:80**
3. Click **View/edit rules**

The **default** rule should currently **Forward** to `student-<lastname>-alb-tg`.

---

## Step 3 — Add Path Rule 1 (`/shop`)

1. **Insert rule** above the default rule
2. **Add condition** → **Path**:

   ```
   /shop
   /shop/*
   ```

3. **Add action** → **Forward to** → `student-<lastname>-alb-tg`
4. **Priority:** `1`
5. **Save**

---

## Step 4 — Add Path Rule 2 (`/support`)

1. **Insert rule** above the default rule
2. **Path**:

   ```
   /support
   /support/*
   ```

3. **Forward to** → `student-<lastname>-alb-tg` (**same target group as Rule 1**)
4. **Priority:** `2`
5. **Save**

---

## Step 5 — Set Default Rule to Custom 404

1. Edit the **default** rule
2. Remove **Forward to**
3. **Add action** → **Return fixed response**

| Field | Value |
|-------|-------|
| Response code | `404` |
| Content type | `text/plain` |
| Response body | `404 Not Found - Customer Error!` |

4. **Save**

### Final rules (one target group)

| Priority | Path condition | Action |
|----------|----------------|--------|
| 1 | `/shop` or `/shop/*` | Forward → `student-<lastname>-alb-tg` |
| 2 | `/support` or `/support/*` | Forward → `student-<lastname>-alb-tg` |
| Default | everything else | Return fixed response **404** |

Screenshot the rules list showing **two path rules** and the **same** target group name on both.

---

## Step 6 — Test in the Browser

| Test URL | Expected result |
|----------|-----------------|
| `http://<ALB-DNS>/shop` | **Shop Page** (refresh may show web-1 or web-2) |
| `http://<ALB-DNS>/support` | **Support Page** (same target group, round-robin) |
| `http://<ALB-DNS>/` | `404 Not Found - Customer Error!` |
| `http://<ALB-DNS>/random` | Same custom 404 |

**Class demo:** Open `/shop` and `/support` side by side — different paths, **one** target group behind both.

---

## Concepts to Understand

| Concept | Explanation |
|---------|-------------|
| **One target group** | A single pool of EC2 instances; ALB load-balances within it |
| **Multiple path rules** | Each path can have its own rule, but forward to the **same** group |
| **Rule priority** | Lower number checked first (Rule 1, then Rule 2, then default) |
| **Fixed response** | ALB answers directly — useful for custom errors without EC2 |

**Lab 1 vs this demo**

| Lab 1 | This demo |
|-------|-----------|
| Default forwards all traffic to one TG | Only `/shop` and `/support` reach the TG |
| `/` shows web servers | `/` returns ALB custom 404 |
| One listener action | Three rules (2 path + 1 default) |

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `/shop` or `/support` shows ALB 404 | Path rule missing; check priority and patterns |
| Apache 404 on `/shop` | Create `/var/www/html/shop/index.html` on **both** instances |
| `/` still shows Lab 1 page | Default rule still **Forwards** — use **Return fixed response** |
| 502 on `/shop` | Targets unhealthy — check Apache and security groups |

---

## Checklist

- [ ] `/shop` and `/support` pages on both instances
- [ ] Two path rules → **same** `student-<lastname>-alb-tg`
- [ ] Default rule → fixed response 404
- [ ] Screenshots: rules list, `/shop`, `/support`, custom 404 on `/`

---

## Revert to Lab 1 (Optional)

1. Delete path rules for `/shop` and `/support`
2. Edit default rule → **Forward to** `student-<lastname>-alb-tg`
