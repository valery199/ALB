# ALB Demo Project

Console-only AWS lab: build an **Application Load Balancer** with **two EC2 web targets** and access the web application through the ALB DNS name.

## Contents

| File | Description |
|------|-------------|
| `STUDENT-GUIDE.md` | Step-by-step lab instructions (AWS Console) |
| `INSTRUCTOR-NOTES.md` | Demo script, grading rubric, troubleshooting |
| `ALB-LAB-GUIDE.docx` | Word version of the student guide (generated) |

## Generate Word Document

```bash
npm install
npm run docx
```

This creates `ALB-LAB-GUIDE.docx` from `STUDENT-GUIDE.md`.

## Lab Summary

1. Create security groups (ALB + web servers)
2. Launch 2 EC2 instances in different AZs with Apache
3. Create a target group and register both instances
4. Create an internet-facing ALB with HTTP listener
5. Access the web app via the ALB DNS name
6. Clean up all resources
