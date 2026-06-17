# ALB Demo Project

Console-only AWS lab: build an **Application Load Balancer** with **two EC2 web targets** and access the web application through the ALB DNS name.

## Contents

| File | Description |
|------|-------------|
| `STUDENT-GUIDE.md` | Step-by-step lab instructions (AWS Console) |
| `PATH-ROUTING-DEMO.md` | Add-on: path-based routing with **one** target group + custom 404 |
| `INSTRUCTOR-NOTES.md` | Demo script, grading rubric, troubleshooting |
| `ALB-LAB-GUIDE.docx` | Word version of the student guide (generated) |
| `PATH-ROUTING-DEMO.docx` | Word version of the path routing demo (generated) |

## Generate Word Documents

```bash
npm install
npm run docx                 # ALB-LAB-GUIDE.docx
npm run docx:path-routing    # PATH-ROUTING-DEMO.docx
npm run docx:all             # both
```

## Lab Summary

1. Create security groups (ALB + web servers)
2. Launch 2 EC2 instances in different AZs with Apache
3. Create a target group and register both instances
4. Create an internet-facing ALB with HTTP listener
5. Access the web app via the ALB DNS name
6. Clean up all resources
