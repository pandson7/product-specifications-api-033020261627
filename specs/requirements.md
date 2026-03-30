# Requirements Document

## Introduction

This document defines the requirements for the Product Specifications API — a REST API that exposes product specification data (product name, category, brand, and other flexible attributes) stored in Amazon DynamoDB. The API supports flexible JSON schemas, sample data seeding, and retrieval of product specifications through well-defined endpoints.

## Requirements

### Requirement 1: List All Products
**User Story:** As an API consumer, I want to retrieve a list of all product specifications, so that I can browse the full product catalog.

#### Acceptance Criteria
1. WHEN a GET request is made to `/products` THE SYSTEM SHALL return a JSON array of all product specification records from DynamoDB.
2. WHEN the DynamoDB table contains no records THE SYSTEM SHALL return an empty JSON array with HTTP status 200.
3. WHEN the request succeeds THE SYSTEM SHALL return HTTP status 200 with a `Content-Type` of `application/json`.

---

### Requirement 2: Get Product by ID
**User Story:** As an API consumer, I want to retrieve a single product specification by its unique ID, so that I can view detailed information about a specific product.

#### Acceptance Criteria
1. WHEN a GET request is made to `/products/{productId}` with a valid product ID THE SYSTEM SHALL return the full product specification JSON object with HTTP status 200.
2. WHEN a GET request is made to `/products/{productId}` with a non-existent product ID THE SYSTEM SHALL return HTTP status 404 with an error message indicating the product was not found.

---

### Requirement 3: Create a Product
**User Story:** As an API consumer, I want to create a new product specification via the API, so that I can add products to the catalog.

#### Acceptance Criteria
1. WHEN a POST request is made to `/products` with a valid JSON body containing at least `productName`, `category`, and `brand` THE SYSTEM SHALL create the record in DynamoDB and return HTTP status 201 with the created product object including a generated `productId`.
2. WHEN a POST request is made to `/products` with a body missing required fields (`productName`, `category`, or `brand`) THE SYSTEM SHALL return HTTP status 400 with a validation error message.
3. WHEN a product is created THE SYSTEM SHALL accept additional arbitrary JSON attributes beyond the required fields to support flexible schema.

---

### Requirement 4: Sample Data Seeding
**User Story:** As a developer, I want sample product specification data to be seeded into DynamoDB during deployment, so that I can immediately test the API without manual data entry.

#### Acceptance Criteria
1. WHEN the CDK stack is deployed THE SYSTEM SHALL insert at least 5 sample product specification records into the DynamoDB table via a custom resource or seed script.
2. WHEN sample data is seeded THE SYSTEM SHALL include diverse products with varying categories, brands, and additional flexible attributes (e.g., weight, dimensions, color, material).

---

### Requirement 5: Flexible JSON Schema
**User Story:** As an API consumer, I want product specifications to support a flexible schema, so that different product types can have different attributes without schema changes.

#### Acceptance Criteria
1. WHEN a product is stored in DynamoDB THE SYSTEM SHALL store the full JSON document as-is, allowing any additional key-value pairs beyond the required fields.
2. WHEN a product is retrieved THE SYSTEM SHALL return all stored attributes including any flexible/dynamic fields.

---

### Requirement 6: API Error Handling
**User Story:** As an API consumer, I want clear error responses, so that I can understand and resolve issues with my requests.

#### Acceptance Criteria
1. WHEN an invalid JSON body is sent in a POST request THE SYSTEM SHALL return HTTP status 400 with a descriptive error message.
2. WHEN an unexpected server error occurs THE SYSTEM SHALL return HTTP status 500 with a generic error message without exposing internal details.
