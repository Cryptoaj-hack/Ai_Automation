# Terraform Infrastructure

Infrastructure as Code for cloud deployment.

## Providers

- Google Cloud Platform (primary)
- AWS (optional)
- Azure (optional)

## Usage

```bash
terraform init
terraform plan
terraform apply
```

## Variables

- `project_id` - Cloud project ID
- `region` - Deployment region
- `environment` - Environment name (dev/staging/prod)
