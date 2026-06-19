resource "aws_route53_zone" "primary" {
  name = "ops.company.com"

  tags = {
    Environment = var.environment
  }
}

resource "aws_route53_health_check" "ops_health" {
  fqdn              = "supplychain.ops.company.com"
  port              = 80
  type              = "HTTP"
  resource_path     = "/health"
  failure_threshold = "3"
  request_interval  = "30"

  tags = {
    Name = "supplychain-web-health-check"
  }
}

# Example Active-Passive Failover Record configuration
resource "aws_route53_record" "primary" {
  zone_id = aws_route53_zone.primary.zone_id
  name    = "supplychain.ops.company.com"
  type    = "A"

  failover_routing_policy {
    type = "PRIMARY"
  }

  set_identifier = "primary-region"
  health_check_id = aws_route53_health_check.ops_health.id

  # Placeholder for ALB alias/CNAME (would normally target ALB dns name)
  ttl     = "60"
  records = ["198.51.100.1"] # Dummy primary IP
}

resource "aws_route53_record" "secondary" {
  zone_id = aws_route53_zone.primary.zone_id
  name    = "supplychain.ops.company.com"
  type    = "A"

  failover_routing_policy {
    type = "SECONDARY"
  }

  set_identifier = "secondary-region"

  ttl     = "60"
  records = ["198.51.100.2"] # Dummy backup IP
}
