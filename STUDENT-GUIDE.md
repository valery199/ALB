# Student Lab Guide — Application Load Balancer with Two Web Targets (Console Only)

Complete every step using the **AWS Management Console**. CLI and Terraform are not required.

---

## Before You Begin

### Region

Pick one AWS Region (e.g. `us-east-1`) and use it for **all** resources in this lab. Note your region in your submission.

### Naming Convention

Use this prefix on all resources you create:

```
student-<your-lastname>-alb-
```

Examples: `student-smith-alb-web-1`, `student-smith-alb-tg`

### What You Will Build

| Component | Count | Purpose |
|-----------|-------|---------|
| EC2 web servers | 2 | Run Apache with different welcome pages |
| Target group | 1 | Register both instances; run health checks |
| Application Load Balancer | 1 | Public URL that distributes HTTP traffic |

### Architecture

```
Internet → ALB (HTTP :80) → Target Group → EC2 Target 1 (AZ-a)
                                        → EC2 Target 2 (AZ-b)
```

You will access the web application **only** through the ALB DNS name — not through instance public IPs.

---

## Part 1 — Security Groups

### Step 1.1 — Create a Key Pair

1. Open **EC2** → **Key Pairs** → **Create key pair**
2. Name: `student-<lastname>-alb-key`
3. Type: **RSA**, Format: **`.pem`** (macOS/Linux) or **`.ppk`** if using PuTTY on Windows
4. Download and store the private key securely — you cannot download it again

### Step 1.2 — Security Group for the ALB

1. **EC2** → **Security Groups** → **Create security group**
2. Settings:

| Field | Value |
|-------|-------|
| Name | `student-<lastname>-alb-alb-sg` |
| Description | Allows HTTP from internet to ALB |
| VPC | **default** |

3. **Inbound rules:**

| Type | Port | Source | Purpose |
|------|------|--------|---------|
| HTTP | 80 | 0.0.0.0/0 | Public web access |

4. **Create security group**

### Step 1.3 — Security Group for Web Servers

1. **Create security group**
2. Settings:

| Field | Value |
|-------|-------|
| Name | `student-<lastname>-alb-web-sg` |
| Description | Allows HTTP from ALB only |
| VPC | **default** |

3. **Inbound rules:**

| Type | Port | Source | Purpose |
|------|------|--------|---------|
| HTTP | 80 | `student-<lastname>-alb-alb-sg` | Traffic from ALB only |
| SSH | 22 | My IP | Connect to configure servers |

> **Important:** Do **not** add HTTP from `0.0.0.0/0` on the web server security group. Instances should only receive web traffic through the ALB.

4. **Create security group**

---

## Part 2 — Launch Two Web Server Instances

Launch **two** instances in **different Availability Zones** so the ALB can demonstrate multi-AZ load balancing.

### Step 2.1 — Launch Instance 1

1. **EC2** → **Instances** → **Launch instances**
2. Settings:

| Setting | Value |
|---------|-------|
| Name | `student-<lastname>-alb-web-1` |
| AMI | **Amazon Linux 2023** or **Ubuntu Server 24.04 LTS** |
| Instance type | `t3.micro` or `t2.micro` |
| Key pair | `student-<lastname>-alb-key` |
| Network (VPC) | **default** |
| Subnet | Any subnet in **Availability Zone 1** (e.g. us-east-1**a**) |
| Auto-assign public IP | **Enable** |
| Security group | Existing → `student-<lastname>-alb-web-sg` |
| Storage | 8 GiB gp3 (default is fine) |

3. **Launch instance** and wait until **Instance state** = `Running`

### Step 2.2 — Launch Instance 2

Repeat Step 2.1 with these changes:

| Setting | Value |
|---------|-------|
| Name | `student-<lastname>-alb-web-2` |
| Subnet | A subnet in a **different** AZ (e.g. us-east-1**b**) |

All other settings stay the same.

### Step 2.3 — Install Apache on Instance 1

1. Select `student-<lastname>-alb-web-1` → copy **Public IPv4 address**
2. Connect via SSH

**Linux / macOS / WSL:**

```bash
chmod 400 student-<lastname>-alb-key.pem
ssh -i student-<lastname>-alb-key.pem ec2-user@<PUBLIC_IP>
```

> Use `ubuntu@<PUBLIC_IP>` if you chose Ubuntu.

**Windows (PowerShell):**

```powershell
ssh -i "C:\path\to\student-<lastname>-alb-key.pem" ec2-user@<PUBLIC_IP>
```

3. Install Apache and create a custom page (**Amazon Linux 2023**):

```bash
sudo dnf update -y
sudo dnf install -y httpd
sudo systemctl enable --now httpd

sudo tee /var/www/html/index.html > /dev/null <<'EOF'
<!DOCTYPE html>
<html>
<head><title>ALB Lab</title></head>
<body style="font-family: Arial; text-align: center; margin-top: 80px;">
  <h1>ALB Lab — Target 1</h1>
  <p>Student: YOUR FULL NAME</p>
  <p>Server: WEB-1</p>
  <p>Availability Zone: AZ-a</p>
</body>
</html>
EOF

curl localhost
```

**Ubuntu alternative:**

```bash
sudo apt update && sudo apt install -y apache2
sudo systemctl enable --now apache2
```

Then create the same `index.html` at `/var/www/html/index.html`.

4. Take a screenshot of the `curl localhost` output

### Step 2.4 — Install Apache on Instance 2

SSH into `student-<lastname>-alb-web-2` and run the same commands, but change the HTML so it clearly says **Target 2**:

```html
<h1>ALB Lab — Target 2</h1>
<p>Server: WEB-2</p>
<p>Availability Zone: AZ-b</p>
```

Verify with `curl localhost` and take a screenshot.

### Step 2.5 — Confirm Direct Access Is Blocked

1. In your browser, try `http://<INSTANCE-1-PUBLIC-IP>`
2. The page should **not** load (timeout or connection refused)

This is expected — only the ALB is allowed to reach port 80 on the instances.

---

## Part 3 — Create the Target Group

### Step 3.1 — Create Target Group

1. **EC2** → **Target Groups** → **Create target group**
2. **Specify group details:**

| Setting | Value |
|---------|-------|
| Target type | **Instances** |
| Target group name | `student-<lastname>-alb-tg` |
| Protocol | HTTP |
| Port | 80 |
| VPC | **default** |
| Protocol version | HTTP1 |

3. **Health checks:**

| Setting | Value |
|---------|-------|
| Health check protocol | HTTP |
| Health check path | `/` |
| Healthy threshold | 2 |
| Unhealthy threshold | 2 |
| Timeout | 5 seconds |
| Interval | 30 seconds |
| Success codes | 200 |

4. Click **Next**

### Step 3.2 — Register Targets

1. Select both instances:
   - `student-<lastname>-alb-web-1`
   - `student-<lastname>-alb-web-2`
2. Port: **80**
3. Click **Include as pending below**
4. **Create target group**

### Step 3.3 — Wait for Healthy Targets

1. Open your target group → **Targets** tab
2. Wait 1–2 minutes until both show **Status: healthy**

| If unhealthy | Check |
|--------------|-------|
| Apache not running | SSH in → `sudo systemctl status httpd` (or `apache2`) |
| Wrong security group | HTTP must come from ALB SG, not 0.0.0.0/0 |
| Health check fails | Run `curl localhost` on the instance |

Take a screenshot showing both targets **healthy**.

---

## Part 4 — Create the Application Load Balancer

### Step 4.1 — Create Load Balancer

1. **EC2** → **Load Balancers** → **Create load balancer**
2. Select **Application Load Balancer** → **Create**
3. **Basic configuration:**

| Setting | Value |
|---------|-------|
| Load balancer name | `student-<lastname>-alb` |
| Scheme | **Internet-facing** |
| IP address type | IPv4 |

4. **Network mapping:**

| Setting | Value |
|---------|-------|
| VPC | **default** |
| Mappings | Select **at least 2 Availability Zones** (same AZs as your instances) |

5. **Security groups:** select `student-<lastname>-alb-alb-sg`

6. **Listeners and routing:**

| Setting | Value |
|---------|-------|
| Protocol | HTTP |
| Port | 80 |
| Default action | Forward to → `student-<lastname>-alb-tg` |

7. **Create load balancer**
8. Wait until **State** = **active** (1–2 minutes)

### Step 4.2 — Copy the ALB DNS Name

1. Select your load balancer
2. Copy **DNS name**, for example:

   `student-smith-alb-1234567890.us-east-1.elb.amazonaws.com`

---

## Part 5 — Test Through the ALB

### Step 5.1 — Open the Web Application

1. In your browser, go to:

   `http://<ALB-DNS-NAME>`

2. You should see **Target 1** or **Target 2**
3. Refresh the page 5–10 times — you should alternate between servers (round-robin)
4. Take screenshots showing both pages loaded via the **same ALB URL**

### Step 5.2 — Verify in the Console

1. **Target Groups** → your target group → **Monitoring** tab — observe request count
2. **Load Balancers** → your ALB → **Monitoring** — confirm traffic is flowing

### Step 5.3 — Failover Demo (Optional)

1. **EC2** → select `student-<lastname>-alb-web-1` → **Instance state** → **Stop instance**
2. Refresh the ALB URL — you should still get a response (from Target 2 only)
3. In **Target Groups** → **Targets**, Target 1 should show **unhealthy**
4. **Start** the instance again → wait until it returns to **healthy**

This demonstrates how the ALB routes traffic only to healthy targets.

---

## Part 6 — Concepts to Understand

| Term | Definition |
|------|------------|
| **Application Load Balancer** | Layer 7 load balancer; distributes HTTP/HTTPS traffic |
| **Listener** | Checks for connection requests on a port (here: HTTP 80) |
| **Target group** | Group of EC2 instances that receive traffic |
| **Health check** | ALB polls `/` every 30s; unhealthy targets receive no traffic |
| **Security group layering** | Internet → ALB SG → Web SG → instances |

**Why two Availability Zones?** If one AZ fails, the ALB can still send traffic to targets in the other AZ.

**Traffic flow:**

```
Browser → ALB (public DNS) → Listener (port 80) → Target Group → Healthy EC2 instance
```

---

## Final Cleanup (Required)

Delete resources in this order to avoid orphaned charges:

### 1. Delete the load balancer

**EC2** → **Load Balancers** → select `student-<lastname>-alb` → **Delete**

### 2. Delete the target group

**EC2** → **Target Groups** → select `student-<lastname>-alb-tg` → **Delete**

> You must delete the ALB before the target group.

### 3. Terminate instances

Terminate `student-<lastname>-alb-web-1` and `student-<lastname>-alb-web-2`

### 4. Delete security groups

Delete `student-<lastname>-alb-alb-sg` and `student-<lastname>-alb-web-sg`

### 5. Delete key pair (optional)

Delete `student-<lastname>-alb-key` if your policy allows

### 6. Verify

**EC2** → filter by `student-<lastname>-alb` — confirm no running instances or load balancers remain.

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| ALB returns 502 Bad Gateway | No healthy targets — check Apache and security groups |
| Targets stay unhealthy | Verify HTTP SG rule sources the **ALB security group** |
| Browser shows same target every time | Only one target may be healthy — check both instances |
| Cannot SSH | Confirm port 22 from **My IP** on web SG |
| ALB DNS does not resolve | Wait until ALB state is **active** |
| Page works on instance IP but not ALB | Instance SG should **not** allow 0.0.0.0/0 on port 80 |

---

## Checklist Before Submission

- [ ] Two EC2 instances in different AZs with distinct web pages
- [ ] Target group created with both instances **healthy**
- [ ] ALB created and **active**
- [ ] Web application accessible via ALB DNS name
- [ ] Screenshots: healthy targets, both pages via ALB, optional failover demo
- [ ] Cleanup completed
