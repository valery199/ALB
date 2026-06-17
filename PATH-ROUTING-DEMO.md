# ALB Listener Rules Demo — Path Routing + Custom 404 (Console Only)

**Add-on lab** — complete **after** the main ALB lab (`STUDENT-GUIDE.md`).

You will **not** create new instances or a new target group. You only add **listener rules** on your **existing** ALB and use your **existing** target group.

---

## Prerequisites (from Lab 1)

You should already have:

| Resource | Name |
|----------|------|
| Load balancer | `student-<lastname>-alb` (State: **active**) |
| Target group | `student-<lastname>-alb-tg` (both targets **healthy**) |
| EC2 instances | `student-<lastname>-alb-web-1`, `student-<lastname>-alb-web-2` |
| Apache | Running on both instances |

---

## What You Will Add

| URL | What happens |
|-----|----------------|
| `http://<ALB-DNS>/lab` | Forward to **existing** `student-<lastname>-alb-tg` |
| `http://<ALB-DNS>/` or any other path | ALB returns **404** — `404 Not Found - Customer Error!` |

### Architecture

```
Internet → ALB :80
              ├─ Rule 1: /lab*   → Forward → existing alb-tg → web-1 / web-2
              └─ Default         → Return fixed response 404 "Customer Error!"
```

---

## Step 1 — Add `/lab` Page on Both Servers

SSH into **web-1** and **web-2** and run the same commands on each instance so either server can respond when the target group load-balances.

```bash
sudo mkdir -p /var/www/html/lab
sudo tee /var/www/html/lab/index.html > /dev/null <<'EOF'
<!DOCTYPE html>
<html>
<body style="font-family:Arial;text-align:center;margin-top:80px;">
  <h1>ALB Path Rule Works!</h1>
  <p>Path: /lab</p>
</body>
</html>
EOF

curl localhost/lab
```

Take a screenshot of the `curl localhost/lab` output on one instance.

---

## Step 2 — Open Listener Rules in the Console

1. Open **EC2** → **Load Balancers**
2. Select your existing ALB: `student-<lastname>-alb`
3. Open the **Listeners and rules** tab
4. Select listener **HTTP:80**
5. Click **View/edit rules**

You should see one **default** rule that currently **Forwards** to `student-<lastname>-alb-tg`.

---

## Step 3 — Add a Path Rule (Forward to Existing Target Group)

1. Click **+** or **Insert rule** (above the default rule)
2. **Add condition** → **Path**
3. Enter both patterns:

   ```
   /lab
   /lab/*
   ```

4. **Add action** → **Forward to** → select your **existing** target group:  
   `student-<lastname>-alb-tg`
5. Set **Priority** to `1`
6. Click **Save**

> Only requests to `/lab` are sent to your EC2 instances. All other paths are handled by the default rule.

---

## Step 4 — Change the Default Rule to a Fixed 404 Response

1. Click the **default** rule (bottom of the list)
2. Click **Edit** (pencil icon)
3. Remove the **Forward to** action
4. **Add action** → **Return fixed response**
5. Configure:

| Field | Value |
|-------|-------|
| Response code | `404` |
| Content type | `text/plain` |
| Response body | `404 Not Found - Customer Error!` |

6. Click **Save**

### Final rule table

| Priority | Condition | Action |
|----------|-----------|--------|
| 1 | Path is `/lab` or `/lab/*` | Forward → `student-<lastname>-alb-tg` |
| Default | (no other rule matches) | Return fixed response **404** |

Take a screenshot of the completed rules list.

---

## Step 5 — Test in the Browser

Use your ALB DNS name from Lab 1.

| Test URL | Expected result |
|----------|-----------------|
| `http://<ALB-DNS>/lab` | Page: **ALB Path Rule Works!** (may alternate web-1 / web-2 on refresh) |
| `http://<ALB-DNS>/` | Plain text: `404 Not Found - Customer Error!` |
| `http://<ALB-DNS>/test` | Same custom 404 message |
| `http://<ALB-DNS>/wrong` | Same custom 404 message |

The 404 on `/` and unknown paths comes **from the ALB** — no EC2 instance is contacted.

Take screenshots of `/lab` and one unknown path (e.g. `/test`).

---

## Concepts to Understand

| Term | Definition |
|------|------------|
| **Listener rule** | Condition + action evaluated in priority order on the ALB |
| **Path condition** | Routes traffic based on the URL path (Layer 7) |
| **Forward action** | Sends the request to a target group (your existing lab setup) |
| **Return fixed response** | ALB responds directly without contacting any backend |
| **Default rule** | Catch-all when no other rule matches — evaluated last |

**Key point:** After this demo, visiting `/` no longer shows your web servers. Only `/lab` reaches your EC2 instances.

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `/lab` returns the custom ALB 404 | Path rule is missing or has lower priority than default; verify patterns `/lab` and `/lab/*` |
| `/lab` shows an Apache 404 page | Run Step 1 on **both** instances |
| `/` still shows Target 1 or Target 2 | Default rule still **Forwards** — change it to **Return fixed response** |
| `/lab` returns 502 Bad Gateway | No healthy targets in the target group — check Apache and security groups from Lab 1 |

---

## Checklist

- [ ] `/lab/index.html` created on both instances
- [ ] Path rule added: `/lab` → forward to existing target group
- [ ] Default rule changed to fixed response 404
- [ ] Screenshots: rules list, `/lab`, and custom 404 on `/` or `/test`

---

## Reverting After Class (Optional)

To restore Lab 1 behavior (round-robin on `/`):

1. Delete the `/lab` path rule
2. Edit the **default** rule → remove fixed response → **Forward to** `student-<lastname>-alb-tg`
