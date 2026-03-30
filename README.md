# Product Specifications API

A comprehensive API for managing product specifications with AWS CDK infrastructure, built with Node.js and deployed on AWS Lambda.

## 🚀 Overview

This project provides a robust REST API for managing product specifications, including CRUD operations, search functionality, and comprehensive AWS infrastructure deployment using CDK.

## 📁 Project Structure

```
product-specifications-api-033020261627/
├── src/                          # Source code
│   ├── handlers/                 # Lambda function handlers
│   ├── models/                   # Data models
│   └── utils/                    # Utility functions
├── cdk-app/                      # AWS CDK infrastructure code
├── specs/                        # API specifications (OpenAPI/Swagger)
├── generated-diagrams/           # Architecture diagrams
├── pricing/                      # Cost analysis and pricing documents
├── qr-code/                      # QR code for project access
├── jira-stories-summary.md       # Development stories summary
└── PROJECT_SUMMARY.md            # Comprehensive project overview
```

## 🛠 Technologies Used

- **Runtime**: Node.js 18.x
- **Infrastructure**: AWS CDK (TypeScript)
- **Database**: Amazon DynamoDB
- **API Gateway**: AWS API Gateway
- **Compute**: AWS Lambda
- **Documentation**: OpenAPI 3.0 Specification

## 🏗 Architecture

The application follows a serverless architecture pattern:

- **API Gateway**: Handles HTTP requests and routing
- **Lambda Functions**: Process business logic
- **DynamoDB**: Stores product specifications data
- **CloudWatch**: Monitoring and logging

See the `generated-diagrams/` folder for detailed architecture diagrams.

## 📋 API Endpoints

- `GET /products` - List all products
- `GET /products/{id}` - Get specific product
- `POST /products` - Create new product
- `PUT /products/{id}` - Update existing product
- `DELETE /products/{id}` - Delete product

Full API documentation is available in the `specs/` directory.

## 🚀 Deployment

### Prerequisites

- AWS CLI configured
- Node.js 18.x or later
- AWS CDK CLI installed

### Deploy Infrastructure

```bash
cd cdk-app
npm install
npm run build
cdk deploy
```

## 💰 Cost Analysis

Detailed pricing analysis and cost optimization recommendations are available in the `pricing/` directory.

## 📊 Development Stories

See `jira-stories-summary.md` for a complete breakdown of development tasks and user stories.

## 🔗 Quick Access

Scan the QR code in the `qr-code/` directory for quick access to the project repository.

## 📄 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📞 Support

For questions or support, please create an issue in this repository.
