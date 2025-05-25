# 使用 OpenJDK 17 作為基礎映像
FROM openjdk:17-jdk-slim

# 設置工作目錄
WORKDIR /app

# 複製 Gradle 配置文件
COPY build.gradle settings.gradle gradlew ./
COPY gradle gradle

# 給 gradlew 執行權限
RUN chmod +x ./gradlew

# 複製源代碼
COPY src src

# 構建應用程式
RUN ./gradlew build -x test

# 暴露端口
EXPOSE 8080

# 運行應用程式
CMD ["java", "-jar", "build/libs/backend-0.0.1-SNAPSHOT.jar"] 