resource "aws_s3_bucket" "customs_docs" {
  bucket        = "supply-chain-customs-documents-storage"
  force_destroy = true

  tags = {
    Name        = "supply-chain-customs-documents-storage"
    Environment = var.environment
  }
}

resource "aws_s3_bucket_versioning" "docs_versioning" {
  bucket = aws_s3_bucket.customs_docs.id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_public_access_block" "public_block" {
  bucket = aws_s3_bucket.customs_docs.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

output "s3_bucket_name" {
  value = aws_s3_bucket.customs_docs.id
}
