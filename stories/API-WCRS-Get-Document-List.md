# API Story: GET /wcrs/documents - Retrieve Patient Document List

## Story Type: API | Feature: 599084 | Effort: 13 hours

---

## Description

### Story Card
**As a** Clinical System  
**I want** to retrieve a list of documents for a patient from the Welsh Care Records Service (WCRS)  
**So that** I can display available clinical documents to the user and enable document retrieval workflows

### Background
The Welsh Care Records Service (WCRS) maintains clinical documents across Wales. The Get Document List endpoint provides a Solr-based search interface to retrieve document metadata for a patient using their identifiers (NHS Number, local patient codes, or other assigning authority identifiers). Document metadata is returned as XML and should be used in conjunction with the Get Document PDF endpoint to retrieve full document content.

### Best Practice
Per WCRS API guidance, the search query must include at least one patient identifier from an assigning authority (e.g., `subjectid_nhs`, `subjectid_149`). The recommended approach is to use MPI PIX to retrieve all subject identifiers for a patient before querying WCRS. Document attributes returned should guide UI presentation to end users, including warnings for draft documents, sensitivity indicators, and misfiling status.

### Objective
Deliver a wrapper service that calls the WCRS Get Document List endpoint, handles query construction, parses XML responses, and returns structured document metadata to consumers within Choose Pharmacy.

---

## Endpoint Details

**HTTP Method:** GET  
**External Endpoint:** `/select` (Solr endpoint)  
**Upstream Base URL:** `https://sandbox.api.nhs.wales/wcrs/solr/v0`  
**Upstream Full URL:** `https://sandbox.api.nhs.wales/wcrs/solr/v0/select?q=[query]&fl=[fields]&fq=[filter]&sort=[sort]&rows=[rows]`

### Query Parameters (Upstream WCRS API)

The following query parameters are sent to the WCRS Solr endpoint:

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `q` | string | Yes | One or more subject identifiers (patient identifiers). Multiple identifiers combined with OR. No spaces or wildcards allowed. | `(subjectid_nhs=6328416709)` or `(subjectid_149=E1088764 OR subjectid_nhs=6328416709)` |
| `fq` | string | No | Filter query to narrow results by document attributes (e.g., document type, source LHB, specialty). | `docattr_documenttypecode:CONSULTATIONNOTE_DIABETES` |
| `fl` | string | No | Comma-separated list of fields to return. If omitted, all stored attributes are returned. | `docattr_documenttype,docattr_documentsubtype,versionno,docattr_specialty,docattr_consultant,docattr_author,sensitivitycode,docattr_draft` |
| `sort` | string | No | Sort order. Supports ascending (asc) and descending (desc). Multiple sort criteria separated by commas. | `eventdt desc` or `eventdt desc, sourcelhb asc` |
| `rows` | integer | No | Maximum number of documents to return. | `50` |

### Request Headers (Upstream)

The service must include required headers when calling WCRS:

| Header | Value | Required | Notes |
|--------|-------|----------|-------|
| `Authorization` | Bearer token | Yes | OAuth 2.0 / JWT token for NHS Wales API Platform |
| `X-Authenticated-User` | Base64-encoded user identifier | Yes | Identifies end user for audit/logging. Format: Base64 of user ID, email, or NADEX format. |
| `Accept` | `application/xml` | Yes | Specify XML response format |

### Request Example

```
GET https://sandbox.api.nhs.wales/wcrs/solr/v0/select?q=(subjectid_nhs=6328416709)&fl=docattr_documenttype,docattr_documentsubtype,versionno,docattr_specialty,docattr_consultant,docattr_author,sensitivitycode,docattr_draft&sort=eventdt%20desc&rows=50
Authorization: Bearer eyJhbGc...
X-Authenticated-User: ZXZhbjAx
Accept: application/xml
```

---

## Response

### Success Response (200 OK) - XML

The WCRS endpoint returns XML containing document metadata. Example response structure:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<response>
  <lst name="responseHeader">
    <bool name="zkConnected">true</bool>
    <int name="status">0</int>
    <int name="QTime">133</int>
    <lst name="params">
      <str name="q">subjectid_nhs:6328416709</str>
      <str name="rows">50</str>
    </lst>
  </lst>
  <result name="response" numFound="11" start="0" numFoundExact="true">
    <doc>
      <str name="id">9731d9b4-0d69-4419-a616-930a1fdfdbdc</str>
      <str name="docid">1ff7a5cf-5bb9-4ef4-b0de-b8b99aef750c</str>
      <str name="supersessionsetid">9731d9b4-0d69-4419-a616-930a1fdfdbdc</str>
      <int name="seqno">1</int>
      <date name="docdt">2022-09-23T10:48:42Z</date>
      <date name="eventdt">2022-09-23T10:48:00Z</date>
      <str name="versionno">1</str>
      <str name="versiondesc">Diabetes Consultation Note (NHS Wales, v5.28.0)</str>
      <str name="sensitivitycode">00</str>
      <str name="locationcode">NDR</str>
      <str name="familyname">BOURNE</str>
      <str name="givenname">Thomas</str>
      <date name="dob">1983-03-27T00:00:00Z</date>
      <str name="sexcode">M</str>
      <str name="sourcelhb">7A2</str>
      <arr name="docattr_documenttype">
        <str>Consultation Note</str>
      </arr>
      <arr name="docattr_documentsubtype">
        <str>Paediatric services</str>
      </arr>
      <arr name="docattr_documenttypecode">
        <str>CONSULTATIONNOTE_DIABETES</str>
      </arr>
      <arr name="docattr_specialty">
        <str>Diabetic Medicine</str>
      </arr>
      <arr name="docattr_consultant">
        <str>GRIFFITHS, Catrin , Ms</str>
      </arr>
      <arr name="docattr_author">
        <str>BOURNE, Jake (NADEX:ja080178)</str>
      </arr>
      <arr name="docattr_draft">
        <str>true</str>
      </arr>
      <arr name="docattr_misfileddate">
        <str>2022-09-24T14:30:00Z</str>
      </arr>
    </doc>
  </result>
</response>
```

### Key Response Fields

| Field | Type | Description |
|-------|------|-------------|
| `numFound` | integer | Total number of documents found matching the query |
| `start` | integer | Index of first document in the result set |
| `numFoundExact` | boolean | Whether the count is exact or estimated |
| `doc` | array | Array of document records, each containing metadata attributes |
| `docid` | string | Unique document ID |
| `docdt` | date | Original document creation date |
| `eventdt` | date | Date of event that updated the document |
| `sensitivitycode` | string | Sensitivity level: '00' (normal) or '10' (highly sensitive) |
| `docattr_draft` | boolean | Indicates document is in draft state |
| `docattr_misfileddate` | date | Date document was flagged as potentially misfiled |
| `docattr_misfilingaccepted_by` | string | User who accepted the misfiling |
| `docattr_misfilingaccepted_on` | date | Date misfiling was accepted |
| `docattr_misfilingrejected_by` | string | User who rejected the misfiling |
| `docattr_misfilingrejected_on` | date | Date misfiling was rejected |

---

## Error Handling

The WCRS endpoint returns XML error responses for invalid requests or server errors.

| HTTP Status | Scenario | WCRS Response | Detail |
|-------------|----------|---------------|--------|
| 200 | Success | `numFound >= 0` with documents | Documents returned or empty result set |
| 400 | Invalid query syntax | XML with error message | Malformed Solr query (spaces in subject ID, invalid operators) |
| 401 | Unauthorized | XML error | Invalid/expired Authorization token or missing X-Authenticated-User header |
| 403 | Forbidden | XML error | Authenticated user lacks permission to access WCRS for patient data |
| 500 | Server error | XML error | WCRS/Solr internal error |
| 502 | Gateway error | Gateway error | WCRS endpoint unreachable or NHS Wales API Platform error |

**Example Error Response (400):**
```xml
<?xml version="1.0" encoding="UTF-8"?>
<response>
  <lst name="responseHeader">
    <int name="status">400</int>
    <str name="error">Spaces are not allowed in subject identifiers</str>
  </lst>
</response>
```

---

## Acceptance Criteria

**Total Scenarios: 7**

### Scenario 1: Retrieve documents for patient with NHS Number

```gherkin
Given a patient with NHS Number 6328416709
When the service calls WCRS GET /select with q=(subjectid_nhs=6328416709)
Then the API returns status 200
And the response contains numFound > 0
And each document includes: docid, docdt, eventdt, versionno, sensitivitycode, sourcelhb
And documents are returned in XML format
And response time is < 500ms
```

### Scenario 2: Retrieve documents with multiple patient identifiers (OR clause)

```gherkin
Given a patient with both NHS Number (6328416709) and local hospital code (E1088764)
When the service calls WCRS GET /select with q=(subjectid_nhs=6328416709 OR subjectid_149=E1088764)
Then the API returns status 200
And documents matching either identifier are included in the result
And numFound reflects total distinct documents (deduplicated)
And response includes all requested attributes
```

### Scenario 3: Filter documents by type using fq parameter

```gherkin
Given a request to retrieve only diabetes consultation notes
When the service calls WCRS GET /select with q=(subjectid_nhs=6328416709)&fq=docattr_documenttypecode:CONSULTATIONNOTE_DIABETES
Then the API returns status 200
And only documents with docattr_documenttypecode=CONSULTATIONNOTE_DIABETES are returned
And filtering does not modify numFound when combined with matching documents
```

### Scenario 4: Limit returned fields using fl parameter

```gherkin
Given a request to retrieve only specific document attributes
When the service calls WCRS GET /select with q=(subjectid_nhs=6328416709)&fl=docattr_documenttype,docattr_specialty,versionno,sensitivitycode,docattr_draft
Then the API returns status 200
And response includes only the requested fields
And all other attributes are omitted
And requested fields are always present in the response (or null if not available)
```

### Scenario 5: Sort documents by event date descending

```gherkin
Given a request for documents sorted by most recent first
When the service calls WCRS GET /select with sort=eventdt%20desc
Then the API returns status 200
And documents are ordered with most recent eventdt first
And subsequent documents have progressively earlier eventdt values
```

### Scenario 6: Handle patient with no documents

```gherkin
Given a patient with NHS Number that has no documents in WCRS
When the service calls WCRS GET /select with q=(subjectid_nhs=0000000000)
Then the API returns status 200
And numFound=0
And result doc array is empty (no documents returned)
And response structure is valid XML
And no data is persisted
```

### Scenario 7: Handle invalid query (missing required patient identifier)

```gherkin
Given a request without a subject identifier parameter
When the service calls WCRS GET /select with q= (empty or missing)
Then the API returns status 400
And response contains error message: "Spaces are not allowed in subject identifiers" or similar validation error
And response indicates query is malformed
And no data is persisted
```

---

## Implementation Notes

### Calling the WCRS Endpoint

1. **Obtain patient identifiers** from MPI PIX or internal patient record (use multiple identifiers where available)
2. **Construct Solr query string:**
   - Combine identifiers with OR: `(subjectid_nhs=X OR subjectid_149=Y)`
   - No spaces allowed in subject IDs
   - Apply filters if needed: `&fq=docattr_documenttypecode:TYPE`
3. **Build request headers:**
   - `Authorization: Bearer [token]` — Obtain from NHS Wales OAuth service
   - `X-Authenticated-User: [Base64(user_id)]` — Encode the calling user's identifier
   - `Accept: application/xml`
4. **Make HTTP GET request** to WCRS endpoint
5. **Parse XML response** — Extract document metadata from `<doc>` elements
6. **Handle errors** — Map WCRS HTTP status to appropriate exception/response
7. **Display misfiling indicators** — Check for `docattr_misfileddate`, `docattr_misfilingaccepted_on`, `docattr_misfilingrejected_on`
8. **Display draft indicator** — If `docattr_draft=true`, show watermark or draft badge to user

### WCRS API Best Practices

- **Use MPI PIX first:** Retrieve all valid subject identifiers for the patient before querying WCRS
- **Minimal field list:** Use `fl` parameter to request only needed attributes (reduces response size and parsing overhead)
- **Pagination:** Use `start` and `rows` parameters for large result sets
- **Sorting:** Default sort by `eventdt desc` to show most recent documents first
- **Misfiled documents:** Always check `docattr_misfileddate` and misfiling acceptance/rejection flags before displaying

### Caching and Rate Limiting

- Document list results may be cached for 5 minutes (300 seconds) if the patient's documents are not expected to change frequently
- WCRS rate limit: Confirm with NHS Wales API Platform (typically 1000 requests/minute per application)
- Monitor response times; WCRS Solr queries may exceed 500ms for large result sets

---

## Definition of Done

- [ ] Service wrapper implemented to call WCRS /select endpoint
- [ ] Query string construction supports multiple patient identifiers with OR
- [ ] Request headers (Authorization, X-Authenticated-User, Accept) correctly set
- [ ] XML response parsing implemented for document metadata extraction
- [ ] All acceptance criteria met
- [ ] Error handling implemented for HTTP 400, 401, 403, 500, 502
- [ ] Empty result set handled gracefully (numFound=0)
- [ ] Response time validated (< 500ms per request)
- [ ] Unit tests passing (80%+ coverage)
- [ ] Integration tests with WCRS sandbox environment passing
- [ ] Logging configured for audit trail (user ID, patient ID, timestamp, response code)
- [ ] Documentation generated
- [ ] Ready for integration testing with Get Document PDF endpoint

---

## Related Endpoints

- **GET /wcrs/documents/{docid}** (future story) — Retrieve full document PDF content
- **MPI PIX** — Look up all subject identifiers for a patient before querying WCRS

---

## Notes

- **Sandbox environment:** `https://sandbox.api.nhs.wales/wcrs/solr/v0`
- **Response format:** Always XML; JSON not supported by WCRS Solr endpoint
- **Patient identifiers:** Must come from MPI PIX or internal patient record; never construct arbitrary subject IDs
- **Audit logging:** X-Authenticated-User enables NHS Wales to log end-user access to patient data for compliance
- **WCRS API version:** This story targets v0 (`/wcrs/solr/v0`); future versions will update the base URL
