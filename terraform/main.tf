terraform {
  required_version = ">= 1.5.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    tls = {
      source  = "hashicorp/tls"
      version = "~> 4.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

variable "aws_region" {
  type        = string
  default     = "us-east-1"
  description = "Target AWS region for deploying global logistics systems"
}

variable "project_name" {
  type        = string
  default     = "global-supply-chain"
  description = "Prefix for resources created in AWS"
}

variable "environment" {
  type        = string
  default     = "production"
  description = "Deployment environment stage"
}
