# Build stage
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

# Copy csproj files and restore
COPY ["src/AccountingService.Api/AccountingService.Api.csproj", "AccountingService.Api/"]
COPY ["src/AccountingService.Application/AccountingService.Application.csproj", "AccountingService.Application/"]
COPY ["src/AccountingService.Domain/AccountingService.Domain.csproj", "AccountingService.Domain/"]
COPY ["src/AccountingService.Infrastructure/AccountingService.Infrastructure.csproj", "AccountingService.Infrastructure/"]

RUN dotnet restore "AccountingService.Api/AccountingService.Api.csproj"

# Copy everything else and build
COPY . .
WORKDIR "/src/src/AccountingService.Api"
RUN dotnet build "AccountingService.Api.csproj" -c Release -o /app/build

# Publish stage
FROM build AS publish
RUN dotnet publish "AccountingService.Api.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Final stage
FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS final
WORKDIR /app
COPY --from=publish /app/publish .

EXPOSE 5000

ENTRYPOINT ["dotnet", "AccountingService.Api.dll"]
