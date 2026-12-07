import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const s3 = new S3Client({
  endpoint: process.env.S3_ENDPOINT || 'http://localhost:9000',
  region: process.env.S3_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY || 'minioadmin',
    secretAccessKey: process.env.S3_SECRET_KEY || 'minioadmin',
  },
  forcePathStyle: true,
});

const BUCKET = process.env.S3_BUCKET || 'community-forum';

@Injectable()
export class UploadsService {
  constructor(private prisma: PrismaService) {}

  async getUploadUrl(dto: { fileName: string; contentType: string; userId: string }) {
    const key = `uploads/${dto.userId}/${Date.now()}-${dto.fileName}`;

    const command = new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      ContentType: dto.contentType,
    });

    const url = await getSignedUrl(s3, command, { expiresIn: 3600 });

    return { uploadUrl: url, key, fileUrl: `${process.env.S3_ENDPOINT || 'http://localhost:9000'}/${BUCKET}/${key}` };
  }

  async getFileUrl(key: string) {
    const command = new GetObjectCommand({
      Bucket: BUCKET,
      Key: key,
    });
    return getSignedUrl(s3, command, { expiresIn: 3600 });
  }
}
