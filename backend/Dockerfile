# Imagen Docker del backend (la usa Render). Se construye en dos etapas para que la imagen final sea liviana.
# ---- Etapa 1: compilar con Maven ----
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -B -q dependency:go-offline
COPY src ./src
RUN mvn -B -q package -DskipTests

# ---- Etapa 2: imagen liviana para correr ----
FROM eclipse-temurin:21-jre
WORKDIR /app
RUN useradd --system --uid 1001 luifa
COPY --from=build /app/target/luifa-api.jar app.jar
USER luifa
EXPOSE 8080
ENV JAVA_OPTS="-XX:MaxRAMPercentage=75"
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
