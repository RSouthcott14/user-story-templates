# API Story: GET /wcrs/documents/{docid} - Retrieve Patient Document PDF

## Story Type: API | Feature: 599086 | Effort: 8 hours

---

## Description

### Story Card
**As a** Clinical System  
**I want** to retrieve a PDF-rendered document from the Welsh Care Records Service (WCRS)  
**So that** I can display the full clinical document content to authorized users

### Background
The Welsh Care Records Service (WCRS) maintains clinical documents across Wales. The Get Document PDF endpoint retrieves the full PDF content of a document previously identified via the Get Document List endpoint. Document metadata (including sensitivity indicators) should be retrieved first to warn clinicians before accessing highly sensitive records.

### Best Practice
Per WCRS API guidance, before requesting a document PDF, the consuming application should have already retrieved document metadata via the Get Document List API to present sensitivity warnings and obtain user confirmation. WCRS identifies highly sensitive documents using the `SensitivityType` attribute. Clinicians should explicitly confirm they wish to proceed with accessing sensitive documents, creating a clear audit trail.

### Objective
Deliver a wrapper service that calls the WCRS Get Document PDF endpoint, validates document access against sensitivity rules, retrieves the PDF binary content, and returns it to consumers within Choose Pharmacy.

---

## Endpoint Details

**HTTP Method:** GET  
**External Endpoint:** `/{docid}`  
**Upstream Base URL:** `https://sandbox.api.nhs.wales/wcrs/documents/v0`  
**Upstream Full URL:** `https://sandbox.api.nhs.wales/wcrs/documents/v0/{docid}`

### Path Parameters (Upstream WCRS API)

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `docid` | string | Yes | Unique document identifier returned from Get Document List API. Format: UUID or system-specific identifier. | `87a9f2d8-4b1a-4c5d-9e3f-2a1b8c9d4e5f` |

### Request Headers (Upstream)

The service must include required headers when calling WCRS:

| Header | Value | Required | Notes |
|--------|-------|----------|---------|
| `Authorization` | Bearer token | Yes | OAuth 2.0 / JWT token for NHS Wales API Platform |
| `X-Authenticated-User` | Base64-encoded user identifier | Yes | Identifies end user for audit/logging. Format: Base64 of user ID, email, or NADEX format. |
| `Accept` | `application/octet-stream` or `application/pdf` | Yes | Specify PDF binary response format |

### Request Example

```
GET https://sandbox.api.nhs.wales/wcrs/documents/v0/87a9f2d8-4b1a-4c5d-9e3f-2a1b8c9d4e5f
Authorization: Bearer ...
X-Authenticated-User: ZXZhbjAx
Accept: application/pdf
```

---

## Response

### Success Response (200 OK) - PDF Binary

The WCRS endpoint returns the PDF document as binary content with the following headers:

| Header | Value | Description |
|--------|-------|-------------|
| `Content-Type` | `application/pdf` | MIME type indicating PDF binary data |
| `Content-Disposition` | `attachment; filename="document.pdf"` | Suggests browser download with filename |
| `Content-Length` | integer | Size of PDF in bytes |

### Response Body

Binary PDF content (not text). The PDF contains the full clinical document rendered for display to authorized clinicians.

### Response Example

```
HTTP/1.1 200 OK
Content-Type: application/pdf
Content-Length: 45678
Content-Disposition: attachment; filename="discharge-letter-2024-01-15.pdf"

[Binary PDF data: %PDF-1.4 ... %%EOF]
```

---

## Error Handling

The WCRS endpoint returns error responses for invalid requests, missing documents, or authorization failures.

| HTTP Status | Scenario | Detail | Error Format |
|-------------|----------|--------|------------|
| 200 | Success | PDF document returned | Binary PDF content |
| 400 | Invalid document ID | Malformed or missing `docid` parameter | JSON error response with `proxy-error` |
| 401 | Unauthorized | Invalid/expired Authorization token or missing X-Authenticated-User header | JSON error response: `InvalidAccessToken` or `AccessTokenExpired` |
| 403 | Forbidden | Authenticated user lacks permission to access WCRS for this patient or document | JSON error response: `IPDeniedAccess` or insufficient authorization |
| 404 | Not Found | Document ID does not exist in WCRS or document has been archived | JSON error response with `proxy-error` |
| 500 | Server error | WCRS/backend internal error | JSON error response |
| 502 | Gateway error | WCRS endpoint unreachable or NHS Wales API Platform error | JSON error response |

### Error Response Example (401)

```json
{
  "proxy-error": {
    "source": "Proxy",
    "code": "InvalidAccessToken",
    "description": "Invalid access token",
    "message-id": "63decc4a-2d42-4d87-9b76-6d88538ee1ce87"
  }
}
```

---

## Acceptance Criteria

**Total Scenarios: 7**

### Scenario 1: Retrieve document PDF successfully with valid document ID

```gherkin
Given a clinician has requested a document with valid docid from Get Document List
When the service calls WCRS GET /documents/v0/{docid}
Then the API returns status 200
And response Content-Type is application/pdf
And response body contains binary PDF data
And PDF is readable and not corrupted
And response time is < 1000ms
```

### Scenario 2: Retrieve document with correct authorization headers

```gherkin
Given a request includes valid Authorization token and X-Authenticated-User header
When the service calls WCRS GET /documents/v0/{docid}
Then the API returns status 200
And response includes Content-Disposition header with filename
And PDF binary data is complete
And audit log captures user ID and document access timestamp
```

### Scenario 3: Handle invalid document ID (malformed format)

```gherkin
Given a request with malformed or invalid docid format
When the service calls WCRS GET /documents/v0/{invalid-id}
Then the API returns status 400
And response contains error message: "Invalid document ID format" or similar validation error
And response indicates request is malformed
And no data is persisted
```

### Scenario 4: Handle missing document (404 Not Found)

```gherkin
Given a request for a document ID that does not exist in WCRS
When the service calls WCRS GET /documents/v0/{non-existent-docid}
Then the API returns status 404
And response contains error message: "Document not found" or "Document ID does not exist"
And response indicates document is unavailable
And no data is persisted
```

### Scenario 5: Handle unauthorized access (invalid token)

```gherkin
Given a request with expired or invalid Authorization token
When the service calls WCRS GET /documents/v0/{docid}
Then the API returns status 401
And response contains error message: "InvalidAccessToken" or "AccessTokenExpired"
And response code clearly indicates authentication failure
And no document data is returned
And no data is persisted
```

### Scenario 6: Handle forbidden access (insufficient permissions)

```gherkin
Given a clinician without permission to access this patient's records
When the service calls WCRS GET /documents/v0/{docid}
Then the API returns status 403
And response contains error message: "IPDeniedAccess" or "Insufficient authorization"
And response indicates user is not authorized for this document
And no document data is returned
And no data is persisted
```

### Scenario 7: Handle WCRS backend unavailability

```gherkin
Given WCRS endpoint is temporarily unavailable or unreachable
When the service calls WCRS GET /documents/v0/{docid}
Then the API returns status 502
And response contains error message indicating gateway/service unavailable
And response suggests retry attempt
And no data is persisted
```

---

## Implementation Notes

### Calling the WCRS Endpoint

1. **Retrieve document metadata first** via Get Document List API to obtain docid and sensitivity information
2. **Validate sensitivity level:**
   - If `SensitivityType` = 'highly sensitive' (10), display warning to clinician
   - Require explicit user confirmation before proceeding
   - Log user's confirmation decision for audit trail
3. **Construct request:**
   - Use docid as path parameter: `/documents/v0/{docid}`
   - Include valid Authorization token (obtain from OAuth service)
   - Include X-Authenticated-User header (Base64-encoded user identifier)
   - Accept header: `application/pdf`
4. **Make HTTP GET request** to WCRS endpoint
5. **Validate response:**
   - Check HTTP status code (200 = success)
   - Validate Content-Type is `application/pdf`
   - Check Content-Length > 0
6. **Handle binary data:**
   - Stream PDF binary content directly to consumer (do not parse or modify)
   - Set Content-Type to `application/pdf` in response
   - Set Content-Disposition to suggest filename
7. **Audit logging:**
   - Log successful retrieval: user ID, patient ID, document ID, timestamp
   - Log failed attempts: user ID, reason for failure, timestamp
8. **Error handling:**
   - Map WCRS HTTP status codes to appropriate application exceptions
   - Provide clear error messages to end users
   - Avoid exposing sensitive error details in UI

### WCRS API Best Practices

- **Always warn about sensitivity** — Retrieve document metadata first to identify highly sensitive documents
- **User confirmation** — Require explicit clinical confirmation for sensitive documents (create audit evidence)
- **Direct streaming** — Stream PDF binary directly to client without buffering entire file in memory (for large documents)
- **Content-Type validation** — Verify response Content-Type is `application/pdf` before processing
- **Error retry logic** — Implement exponential backoff for 502/503 responses
- **Timeout management** — Set reasonable HTTP timeout (5-10 seconds); WCRS may take time for PDF rendering
- **Audit compliance** — Log all document access with user ID, timestamp, and outcome for NHS compliance

### Caching and Rate Limiting

- **Do NOT cache PDF content** — Each request must fetch fresh from WCRS to ensure audit trail and security
- **Cache document metadata only** — Get Document List results may be cached 5 minutes if document inventory is stable
- **WCRS rate limit** — Confirm with NHS Wales API Platform (typically 1000 requests/minute per application)
- **Monitor response times** — PDF rendering may exceed 500ms for large/complex documents

---

## Definition of Done

- [ ] Service wrapper implemented to call WCRS /documents/{docid} endpoint
- [ ] Authorization header correctly set with valid token from NHS Wales OAuth
- [ ] X-Authenticated-User header included and Base64-encoded
- [ ] Accept header set to `application/pdf`
- [ ] Binary PDF response validated (Content-Type, Content-Length, PDF signature)
- [ ] All acceptance criteria met (7 scenarios pass)
- [ ] Error handling implemented for HTTP 400, 401, 403, 404, 500, 502
- [ ] Sensitivity warning logic integrated (calls Get Document List first)
- [ ] User confirmation required for highly sensitive documents
- [ ] Audit logging configured for access tracking (user, patient, document, timestamp)
- [ ] PDF content streamed directly without in-memory buffering
- [ ] Response time validated (< 1000ms for typical documents)
- [ ] Unit tests passing (80%+ coverage)
- [ ] Integration tests with WCRS sandbox environment passing
- [ ] Documentation generated
- [ ] Ready for integration with Get Document List story

---

## Related Endpoints

- **GET /wcrs/select** (Get Document List API) — Must be called first to retrieve document metadata and check sensitivity
- **MPI PIX** — Look up patient identifiers before calling Get Document List

---

## Notes

- **Sandbox environment:** `https://sandbox.api.nhs.wales/wcrs/documents/v0`
- **Response format:** Always binary PDF; JSON not supported
- **Document ID source:** Always use docid returned from Get Document List API; never construct arbitrary IDs
- **Sensitivity handling:** WCRS API spec recommends sensitivity check workflow: retrieve metadata → warn user → confirm → fetch PDF
- **Audit compliance:** X-Authenticated-User header enables NHS Wales to log clinician access to patient data
- **PDF rendering:** WCRS performs server-side PDF rendering; response time depends on document complexity
- **API version:** This story targets v0 (`/wcrs/documents/v0`); future versions will update the base URL
- **Binary handling:** Treat response as opaque binary stream; do not attempt to parse or modify PDF content
