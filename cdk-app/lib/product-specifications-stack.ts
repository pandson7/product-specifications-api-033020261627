import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as cr from 'aws-cdk-lib/custom-resources';
import * as path from 'path';

const SUFFIX = '033020261627';

export class ProductSpecificationsStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // DynamoDB Table
    const table = new dynamodb.Table(this, `ProductSpecifications-${SUFFIX}`, {
      tableName: `ProductSpecifications-${SUFFIX}`,
      partitionKey: { name: 'productId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    table.autoScaleReadCapacity({ minCapacity: 5, maxCapacity: 25 });
    table.autoScaleWriteCapacity({ minCapacity: 5, maxCapacity: 25 });

    // Lambda Function
    const fn = new lambda.Function(this, `ProductApiHandler-${SUFFIX}`, {
      functionName: `ProductApiHandler-${SUFFIX}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../src/lambda')),
      environment: { TABLE_NAME: table.tableName },
      timeout: cdk.Duration.seconds(30),
    });

    table.grantReadWriteData(fn);

    // API Gateway
    const api = new apigateway.RestApi(this, `ProductSpecsApi-${SUFFIX}`, {
      restApiName: `ProductSpecsApi-${SUFFIX}`,
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
      },
    });

    const integration = new apigateway.LambdaIntegration(fn);
    const products = api.root.addResource('products');
    products.addMethod('GET', integration);
    products.addMethod('POST', integration);
    const product = products.addResource('{productId}');
    product.addMethod('GET', integration);

    // Sample Data Seeding
    const sampleProducts = [
      { productId: { S: 'prod-001' }, productName: { S: 'Wireless Mouse' }, category: { S: 'Electronics' }, brand: { S: 'TechBrand' }, color: { S: 'Black' }, weight: { S: '85g' }, connectivity: { S: 'Bluetooth 5.0' } },
      { productId: { S: 'prod-002' }, productName: { S: 'Running Shoes' }, category: { S: 'Footwear' }, brand: { S: 'SprintMax' }, color: { S: 'Blue' }, size: { S: '10' }, material: { S: 'Mesh' }, weight: { S: '280g' } },
      { productId: { S: 'prod-003' }, productName: { S: 'Stainless Steel Water Bottle' }, category: { S: 'Kitchen' }, brand: { S: 'HydroLife' }, capacity: { S: '750ml' }, material: { S: 'Stainless Steel' }, color: { S: 'Silver' } },
      { productId: { S: 'prod-004' }, productName: { S: 'Yoga Mat' }, category: { S: 'Fitness' }, brand: { S: 'FlexFit' }, thickness: { S: '6mm' }, material: { S: 'TPE' }, color: { S: 'Purple' }, dimensions: { S: '183x61cm' } },
      { productId: { S: 'prod-005' }, productName: { S: 'Mechanical Keyboard' }, category: { S: 'Electronics' }, brand: { S: 'KeyMaster' }, switchType: { S: 'Cherry MX Blue' }, layout: { S: 'Full-size' }, backlight: { S: 'RGB' }, weight: { S: '1.1kg' } },
    ];

    new cr.AwsCustomResource(this, `SeedData-${SUFFIX}`, {
      onCreate: {
        service: 'DynamoDB',
        action: 'batchWriteItem',
        parameters: {
          RequestItems: {
            [table.tableName]: sampleProducts.map(item => ({
              PutRequest: { Item: item },
            })),
          },
        },
        physicalResourceId: cr.PhysicalResourceId.of(`seed-data-${SUFFIX}`),
      },
      policy: cr.AwsCustomResourcePolicy.fromSdkCalls({ resources: [table.tableArn] }),
    });

    // Outputs
    new cdk.CfnOutput(this, 'ApiUrl', { value: api.url, description: 'API Gateway URL' });
    new cdk.CfnOutput(this, 'TableName', { value: table.tableName });
  }
}
