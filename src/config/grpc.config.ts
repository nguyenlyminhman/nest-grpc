import { join } from 'path';
import { readdirSync, statSync } from 'fs';
import { GrpcOptions, Transport } from '@nestjs/microservices';

// 🧭 Hàm đệ quy tìm tất cả file .proto
function findProtoFiles(dir: string): string[] {
  const results: string[] = [];
  const list = readdirSync(dir);

  list.forEach((file) => {
    const fullPath = join(dir, file);
    const stat = statSync(fullPath);

    if (stat.isDirectory()) {
      results.push(...findProtoFiles(fullPath)); // đệ quy
    } else if (file.endsWith('.proto')) {
      results.push(fullPath);
    }
  });

  return results;
}

// 🧩 Lấy tất cả file .proto trong thư mục src/proto
// const protoDir = 'src/proto';
// console.log(process.cwd());

let protoDir = '';

if (process.env.NODE_ENV === 'production') {
  protoDir = join(__dirname, '../proto');
} else {
  protoDir = join(process.cwd(), 'src/proto');
}

const allProtoFiles = findProtoFiles(protoDir);

console.log('allProtoFiles', allProtoFiles);


export const grpcConfig: GrpcOptions = {
  transport: Transport.GRPC,
  options: {
    package: ['mock','user', 'order', 'common'], // có thể thêm nhiều package
    protoPath: allProtoFiles,
    url: process.env.GRPC_URL || '0.0.0.0:50051',
  },
};
