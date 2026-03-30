import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, ScanCommand, GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import { randomUUID } from 'crypto';

const client = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TABLE_NAME = process.env.TABLE_NAME;

const headers = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
};

export const handler = async (event) => {
  try {
    const method = event.httpMethod;
    const path = event.resource;

    if (method === 'OPTIONS') {
      return { statusCode: 200, headers, body: '' };
    }

    if (method === 'GET' && path === '/products') {
      const { Items } = await client.send(new ScanCommand({ TableName: TABLE_NAME }));
      return { statusCode: 200, headers, body: JSON.stringify(Items || []) };
    }

    if (method === 'GET' && path === '/products/{productId}') {
      const productId = event.pathParameters.productId;
      const { Item } = await client.send(new GetCommand({ TableName: TABLE_NAME, Key: { productId } }));
      if (!Item) {
        return { statusCode: 404, headers, body: JSON.stringify({ message: 'Product not found' }) };
      }
      return { statusCode: 200, headers, body: JSON.stringify(Item) };
    }

    if (method === 'POST' && path === '/products') {
      let body;
      try {
        body = JSON.parse(event.body);
      } catch {
        return { statusCode: 400, headers, body: JSON.stringify({ message: 'Invalid JSON body' }) };
      }
      const { productName, category, brand } = body;
      if (!productName || !category || !brand) {
        return { statusCode: 400, headers, body: JSON.stringify({ message: 'Missing required fields: productName, category, brand' }) };
      }
      const item = { ...body, productId: randomUUID() };
      await client.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));
      return { statusCode: 201, headers, body: JSON.stringify(item) };
    }

    return { statusCode: 400, headers, body: JSON.stringify({ message: 'Unsupported route' }) };
  } catch (err) {
    console.error('Error:', err);
    return { statusCode: 500, headers, body: JSON.stringify({ message: 'Internal server error' }) };
  }
};
