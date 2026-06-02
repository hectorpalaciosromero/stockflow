$env:JAVA_HOME = 'C:\Program Files\Java\jdk-21'
$env:Path = "$env:JAVA_HOME\bin;$env:Path"

Write-Host "Using Java version:"
java -version

Write-Host 'Starting Eureka...'
Start-Process -FilePath 'cmd.exe' -ArgumentList '/c', 'mvn spring-boot:run -f backend\pom.xml -pl eureka-server' -WindowStyle Normal
Start-Sleep -Seconds 10

Write-Host 'Starting Config Server...'
Start-Process -FilePath 'cmd.exe' -ArgumentList '/c', 'mvn spring-boot:run -f backend\pom.xml -pl config-server' -WindowStyle Normal
Start-Sleep -Seconds 10

Write-Host 'Starting Microservices...'
Start-Process -FilePath 'cmd.exe' -ArgumentList '/c', 'mvn spring-boot:run -f backend\pom.xml -pl product-service' -WindowStyle Normal
Start-Process -FilePath 'cmd.exe' -ArgumentList '/c', 'mvn spring-boot:run -f backend\pom.xml -pl inventory-service' -WindowStyle Normal
Start-Process -FilePath 'cmd.exe' -ArgumentList '/c', 'mvn spring-boot:run -f backend\pom.xml -pl customer-service' -WindowStyle Normal
Start-Process -FilePath 'cmd.exe' -ArgumentList '/c', 'mvn spring-boot:run -f backend\pom.xml -pl order-service' -WindowStyle Normal
Start-Process -FilePath 'cmd.exe' -ArgumentList '/c', 'mvn spring-boot:run -f backend\pom.xml -pl notification-service' -WindowStyle Normal
Start-Sleep -Seconds 15

Write-Host 'Starting API Gateway...'
Start-Process -FilePath 'cmd.exe' -ArgumentList '/c', 'mvn spring-boot:run -f backend\pom.xml -pl api-gateway' -WindowStyle Normal

Write-Host 'Starting Angular...'
Start-Process -FilePath 'cmd.exe' -ArgumentList '/c', 'npm start' -WorkingDirectory 'frontend' -WindowStyle Normal
