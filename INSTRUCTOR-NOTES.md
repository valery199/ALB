# Instructor Notes — ALB Demo Lab

Teaching and demo guide for the Application Load Balancer lab.

---

## Recommended Schedule

| Session | Topics | Activity |
|---------|--------|----------|
| 1 | Load balancing concepts, ALB vs CLB/NLB | Lecture + architecture diagram |
| 2 | Live demo (Parts 1–5) | Instructor builds in console (~20 min) |
| 3 | Student hands-on + cleanup | Students follow STUDENT-GUIDE |

---

## Pre-Lab Setup (Instructor)

### AWS Educate / Learner Lab

If students use AWS Academy Learner Lab:

- Confirm EC2, VPC, ELB, and Target Group actions are allowed
- Remind students to use the **default VPC** (simplest path)
- Provide a shared help channel for region consistency

### Cost Controls

- ALB has a base hourly charge (~$0.0225/hr) plus LCU usage — emphasize same-day teardown
- Two `t3.micro` instances ≈ minimal compute cost for a 1–2 hour lab
- Set a billing alarm at $10 as an optional add-on

### Demo Naming (Instructor)

For in-class demos, use a `class-alb-` prefix instead of `student-<lastname>-alb-`:

| Resource | Demo name |
|----------|-----------|
| Key pair | `class-alb-key` |
| ALB security group | `class-alb-alb-sg` |
| Web security group | `class-alb-web-sg` |
| Instances | `class-alb-web-1`, `class-alb-web-2` |
| Target group | `class-alb-tg` |
| Load balancer | `class-alb` |

---

## Demonstration Script (~20 min)

| Step | Time | Action |
|------|------|--------|
| 1 | 3 min | Draw architecture: Internet → ALB → TG → 2 EC2 in different AZs |
| 2 | 3 min | Create ALB SG (HTTP 80 from anywhere) and Web SG (HTTP from ALB SG only) |
| 3 | 5 min | Launch 2 instances in different AZs; SSH and install Apache with distinct pages |
| 4 | 4 min | Create target group, register both instances, wait for healthy |
| 5 | 3 min | Create internet-facing ALB, listener HTTP:80 → target group |
| 6 | 2 min | Browser → ALB DNS → refresh to show round-robin |

### Key talking points during demo

1. **Why not access EC2 directly?** Web SG blocks public HTTP — defense in depth.
2. **Health checks** — ALB only sends traffic to targets returning HTTP 200 on `/`.
3. **Multi-AZ** — ALB needs subnets in 2+ AZs; instances in different AZs for HA.
4. **502 errors** — always means no healthy targets behind the listener.

---

## Model Reflection Answers

### 1. ALB vs Classic Load Balancer

**ALB** operates at Layer 7 (HTTP/HTTPS). It supports path-based routing, host-based routing, and WebSockets. **CLB** is legacy Layer 4/7 with fewer features. For new HTTP workloads, ALB is the standard choice.

### 2. Why two security groups?

Separating ALB and instance security groups enforces that only the load balancer can reach the web servers on port 80. The instances are never directly exposed to the internet for HTTP traffic.

### 3. What happens when a target is unhealthy?

The ALB stops routing new requests to that target. Existing connections may complete, but new requests go only to healthy targets. If all targets are unhealthy, clients receive **502 Bad Gateway**.

### 4. Costs after lab

- **ALB** — hourly charge until deleted (largest cost in a short lab)
- **EC2 instances** — hourly until terminated
- **EBS volumes** — per GB-month until volumes are deleted with instances

### 5. Common student problems

- Allowing HTTP from `0.0.0.0/0` on the instance SG (bypasses the ALB security model)
- Both instances in the same subnet/AZ (works but misses the HA teaching point)
- Forgetting to select the ALB SG as the HTTP source on the web SG
- Creating the target group in a different VPC than the instances
- Trying to delete the target group before the ALB

---

## Grading Rubric (Suggested)

| Criteria | Points |
|----------|--------|
| Two instances with distinct web pages | 20 |
| Target group with both targets healthy | 20 |
| ALB active and forwarding to target group | 25 |
| Web app accessible via ALB DNS (screenshots) | 25 |
| Cleanup completed | 10 |
| **Total** | **100** |

---

## Generate Word Document

From the project folder:

```bash
npm install
npm run docx
```

Output: `ALB-LAB-GUIDE.docx`
