import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { logger } from '../utils/logger';

// Initialize the AWS S3 client using standard environment configuration
const s3 = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'dummy_access_key',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'dummy_secret_key',
  }
});

const BUCKET_NAME = process.env.AWS_S3_BUCKET || 'supply-chain-customs-documents-storage';

export const uploadDocumentToS3 = async (
  fileName: string,
  fileContent: Buffer | string,
  contentType: string
): Promise<string> => {
  try {
    const key = `customs/${Date.now()}_${fileName}`;
    const command = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      Body: typeof fileContent === 'string' ? Buffer.from(fileContent) : fileContent,
      ContentType: contentType,
    });

    await s3.send(command);
    
    // Construct the public S3 URL
    const s3Url = `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION || 'us-east-1'}.amazonaws.com/${key}`;
    logger.info(`[S3] File uploaded successfully to: ${s3Url}`);
    return s3Url;
  } catch (error) {
    logger.error(`[S3] File upload failed: ${(error as Error).message}`);
    throw new Error(`AWS S3 Upload Failed: ${(error as Error).message}`);
  }
};
