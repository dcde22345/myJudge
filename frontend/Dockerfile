# 第一階段：構建應用程式
FROM node:18-alpine AS build

# 設置工作目錄
WORKDIR /app

# 複製 package.json 和 package-lock.json
COPY package*.json ./

# 安裝依賴
RUN npm ci

# 複製源代碼
COPY . .

# 構建應用程式
RUN npm run build

# 第二階段：運行應用程式
FROM nginx:alpine

# 複製構建後的文件到 nginx
COPY --from=build /app/build /usr/share/nginx/html

# 複製 nginx 配置文件
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 暴露端口
EXPOSE 80

# 啟動 nginx
CMD ["nginx", "-g", "daemon off;"] 