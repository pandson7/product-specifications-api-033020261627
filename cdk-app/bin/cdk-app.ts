#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { ProductSpecificationsStack } from '../lib/product-specifications-stack';

const app = new cdk.App();
new ProductSpecificationsStack(app, 'ProductSpecificationsStack033020261627', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION,
  },
});
