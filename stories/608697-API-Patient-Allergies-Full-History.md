# API: Retrieve Patient Allergies Full History from SMR

## Story Type: API | Feature: 606759 | Effort: 13 hours

---

## Description

### Story Card
**As a** Clinical System  
**I want** to retrieve the complete allergy history for a patient from the Shared Medicines Record (SMR)  
**So that** I can display all historical allergy records (current and historical) with source information and decision support

### Background
Currently, the system retrieves only the current active allergies from the SMR via story 597774. The UI story 608696 requires access to the full history of allergy records, including:
- Current allergies
- Historical/removed allergies
- Date recorded and date removed
- Recording source (GP Practice, secondary care, patient-reported)
- Clinical status and verification status
- Reaction manifestations and severity

The SMR API (`/AllergyIntolerance`) returns a consolidated view of allergies from the GP record. This story implements the backend integration to pass the full FHIR AllergyIntolerance bundle to the UI without consolidation, allowing the UI to display the complete history.

### Objective
Deliver a new API endpoint that retrieves the complete allergy and intolerance history from the SMR, with optional filtering by date range and source, supporting the UI requirements for 608696.

---

## Endpoint Details

**HTTP Method:** GET  
**Endpoint:** `/api/v1/Patient/{patientId}/allergies/history`  
**Full URL:** `https://api.example.com/api/v1/Patient/{patientId}/allergies/history`

### Path Parameters
- `patientId`: [UUID, required] - Choose Pharmacy patient identifier

### Query Parameters
- `nhsNumber`: [string, required] - NHS Number used to query SMR (the system will validate this matches the patient)
- `from`: [date-time, optional, ISO 8601] - Retrieve allergies recorded on or after this date (e.g. 2023-01-01)
- `to`: [date-time, optional, ISO 8601] - Retrieve allergies recorded on or before this date
- `includeInactive`: [boolean, optional, default: false] - Include inactive/removed allergies in response

---

## Request

### Request Headers
```
Authorization: Bearer {token}
Content-Type: application/json
Accept: application/json
```

### Request Example
```
GET /api/v1/Patient/3fa85f64-5717-4562-b3fc-2c963f66afa6/allergies/history?nhsNumber=1234567890&includeInactive=true
Authorization: Bearer ey...
```

---

## Response

### Success Response (200 OK)
```json
{
  "patientId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "nhsNumber": "1234567890",
  "patientName": "SURNAME, GivenName",
  "dateOfBirth": "1980-05-15",
  "allergies": [
    {
      "allergyId": "urn:uuid:f47ac10b-58cc-4372-a567-0e02b2c3d479",
      "substance": {
        "code": "14806",
        "display": "Penicillin",
        "system": "http://snomed.info/sct"
      },
      "clinicalStatus": "active",
      "verificationStatus": "confirmed",
      "recordedDate": "2023-10-15T10:30:00Z",
      "recordedBy": "Dr. John Smith",
      "recordingSource": "GP Practice",
      "reactions": [
        {
          "manifestation": {
            "code": "271807003",
            "display": "Skin rash",
            "system": "http://snomed.info/sct"
          },
          "severity": "moderate",
          "description": "Widespread rash across trunk and limbs"
        },
        {
          "manifestation": {
            "code": "56018004",
            "display": "Wheezing",
            "system": "http://snomed.info/sct"
          },
          "severity": "mild"
        }
      ],
      "note": "Patient reports allergy confirmed after previous exposure"
    },
    {
      "allergyId": "urn:uuid:b87ac10b-58cc-4372-a567-0e02b2c3d480",
      "substance": {
        "code": "373270004",
        "display": "Propofol",
        "system": "http://snomed.info/sct"
      },
      "clinicalStatus": "inactive",
      "verificationStatus": "unconfirmed",
      "recordedDate": "2021-06-20T14:15:00Z",
      "inactiveDate": "2024-01-10T09:00:00Z",
      "recordedBy": "Sister Patricia Brown",
      "recordingSource": "Secondary Care",
      "reactions": [
        {
          "manifestation": {
            "code": "271807003",
            "display": "Skin rash",
            "system": "http://snomed.info/sct"
          },
          "severity": "mild"
        }
      ],
      "note": "Removed - patient reports no reaction on re-exposure. Recommend re-evaluation."
    }
  ],
  "smrMetadata": {
    "lastUpdated": "2024-12-01T08:30:00Z",
    "smrApiVersion": "1.0.31",
    "consolidatedRecord": false
  }
}
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| `patientId` | UUID | Choose Pharmacy patient identifier |
| `nhsNumber` | string | NHS Number used for query |
| `patientName` | string | Full name from SMR (for verification) |
| `dateOfBirth` | date | Date of birth from SMR (for verification) |
| `allergies` | array | Array of allergy records (see below) |
| `smrMetadata` | object | Metadata about the SMR query |

**Allergy Record Fields:**

| Field | Type | Description |
|-------|------|-------------|
| `allergyId` | UUID/URN | Unique identifier from SMR (may be URN for federated data) |
| `substance` | CodedElement | The allergen (code, display, system) |
| `clinicalStatus` | enum | `active` \| `inactive` \| `resolved` |
| `verificationStatus` | enum | `confirmed` \| `unconfirmed` \| `refuted` \| `entered-in-error` |
| `recordedDate` | date-time | When the allergy was recorded |
| `inactiveDate` | date-time | When the allergy was marked as inactive (if applicable) |
| `recordedBy` | string | Clinician name (from SMR) |
| `recordingSource` | string | Source system (GP Practice, Secondary Care, Patient-reported, etc.) |
| `reactions` | array | Array of reaction objects (manifestations and severity) |
| `note` | string | Additional clinical notes |

**Reaction Fields:**

| Field | Type | Description |
|-------|------|-------------|
| `manifestation` | CodedElement | Clinical manifestation (code, display, system) |
| `severity` | enum | `mild` \| `moderate` \| `severe` |
| `description` | string | Additional description of the reaction |

**SMR Metadata Fields:**

| Field | Type | Description |
|-------|------|-------------|
| `lastUpdated` | date-time | When the allergy data was last retrieved from SMR |
| `smrApiVersion` | string | SMR API version used |
| `consolidatedRecord` | boolean | Whether SMR performed deduplication |

### Not Found Response (404)
```json
{
  "error": "PATIENT_NOT_FOUND",
  "message": "Patient with ID 3fa85f64-5717-4562-b3fc-2c963f66afa6 not found",
  "code": "PATIENT_NOT_FOUND"
}
```

### No Allergies Response (200 OK)
When a patient has no allergies recorded:
```json
{
  "patientId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "nhsNumber": "1234567890",
  "patientName": "SURNAME, GivenName",
  "dateOfBirth": "1980-05-15",
  "allergies": [],
  "smrMetadata": {
    "lastUpdated": "2024-12-01T08:30:00Z",
    "smrApiVersion": "1.0.31",
    "consolidatedRecord": false
  }
}
```

---

## Error Handling

| Status Code | Error Code | Description |
|---|---|---|
| 400 | INVALID_PATIENT_ID | Patient ID not in valid UUID format |
| 400 | NHS_NUMBER_MISMATCH | Provided NHS Number does not match patient record |
| 400 | INVALID_NHS_NUMBER | NHS Number not in valid format |
| 400 | INVALID_DATE_RANGE | From date is after To date |
| 401 | UNAUTHORIZED | Invalid/expired authentication token |
| 403 | FORBIDDEN | User lacks permission to retrieve allergies for this patient |
| 404 | PATIENT_NOT_FOUND | Patient record not found in Choose Pharmacy |
| 500 | SMR_SERVICE_ERROR | SMR service returned an error |
| 503 | SMR_SERVICE_UNAVAILABLE | SMR service is temporarily unavailable |

**Error Response Format:**
All errors return `ProblemDetails` format per [API-ERROR-HANDLING.md](../standards/API-ERROR-HANDLING.md):
```json
{
  "type": "https://api.example.com/errors/INVALID_PATIENT_ID",
  "title": "Invalid Patient ID",
  "status": 400,
  "detail": "Patient ID must be a valid UUID. Provided: 'invalid-id'",
  "instance": "/api/v1/Patient/invalid-id/allergies/history"
}
```

---

## Acceptance Criteria

**Total Scenarios: 7**

### Scenario 1: Return Current and Historical Allergies
```gherkin
Given a valid patientId and NHS Number
When GET /api/v1/Patient/{patientId}/allergies/history?nhsNumber={nhsNumber} is called
Then the API returns status 200
And the response includes all current allergies from SMR
And the response includes patient verification fields (name, DOB)
And each allergy includes: allergyId, substance, clinicalStatus, verificationStatus, recordedDate
And each allergy includes reactions with manifestations and severity
```

### Scenario 2: Include Inactive Allergies
```gherkin
Given a patient with both active and inactive allergies
And includeInactive=true is set
When GET /api/v1/Patient/{patientId}/allergies/history?nhsNumber={nhsNumber}&includeInactive=true is called
Then the API returns status 200
And the response includes both active and inactive allergies
And each inactive allergy includes an inactiveDate
And clinicalStatus shows 'inactive' for removed allergies
```

### Scenario 3: Exclude Inactive Allergies (Default)
```gherkin
Given a patient with both active and inactive allergies
And includeInactive is not provided or set to false
When GET /api/v1/Patient/{patientId}/allergies/history?nhsNumber={nhsNumber} is called
Then the API returns status 200
And the response includes only active allergies
And the response excludes inactive/resolved allergies
```

### Scenario 4: Filter by Date Range
```gherkin
Given a patient with allergies recorded across multiple dates
When GET /api/v1/Patient/{patientId}/allergies/history?nhsNumber={nhsNumber}&from=2023-01-01&to=2023-12-31 is called
Then the API returns status 200
And the response includes only allergies recorded within the specified date range
And allergies recorded before 2023-01-01 are excluded
And allergies recorded after 2023-12-31 are excluded
```

### Scenario 5: Patient Not Found
```gherkin
Given an invalid or non-existent patientId
When GET /api/v1/Patient/00000000-0000-0000-0000-000000000000/allergies/history?nhsNumber=1234567890 is called
Then the API returns status 404
And the error is: "Patient with ID 00000000-0000-0000-0000-000000000000 not found"
And no data is persisted
```

### Scenario 6: NHS Number Mismatch
```gherkin
Given a valid patientId
And an NHS Number that does not match the patient record
When GET /api/v1/Patient/{patientId}/allergies/history?nhsNumber=9999999999 is called
Then the API returns status 400
And the error is: "Provided NHS Number does not match patient record"
And no data is persisted
```

### Scenario 7: SMR Service Error Handling
```gherkin
Given a valid patientId and NHS Number
And the SMR service is temporarily unavailable
When GET /api/v1/Patient/{patientId}/allergies/history?nhsNumber={nhsNumber} is called
Then the API returns status 503
And the error is: "SMR service is temporarily unavailable. Please try again later."
And no data is persisted
```

---

## UI Integration (Story 608696)

This API supports the Allergy History UI with the following features:

### Display Requirements
- **Patient verification banner** — Display patient name and DOB from SMR for safety
- **Allergy timeline** — Display allergies sorted by recordedDate (most recent first)
- **Active/Inactive tabs** — Show only active by default, allow toggle to show inactive
- **Allergy card per record** — Each allergy displays:
  - Substance name and code
  - Clinical status (Active/Inactive)
  - Verification status badge (Confirmed/Unconfirmed/Refuted)
  - Date recorded and date removed (if applicable)
  - Recording source
  - Reactions (manifestations and severity)
  - Clinical notes

### Filtering & Search
- **Date range filter** — Use `from` and `to` query parameters to show allergies within a specific period
- **Source filter** — The API returns `recordingSource` for the UI to filter (GP Practice, Secondary Care, etc.)

### Data Transformation Notes
- **Empty allergies** — The API returns an empty array; the UI should display "No allergies recorded"
- **Federated data** — `allergyId` may be a URN format (urn:uuid:...) for GP record data; the UI should handle this gracefully (no secondary detail lookup available)
- **Verification status mapping**:
  - `confirmed` → "Confirmed"
  - `unconfirmed` → "Unconfirmed"
  - `refuted` → "Refuted (No allergy)"
  - `entered-in-error` → "Error (Recorded in error)"

### Safety Features
- **Patient verification** — The UI should cross-match patient name and DOB before displaying allergies
- **Source transparency** — Clearly show the recording source for each allergy
- **No consolidation** — The API does NOT consolidate duplicates; duplicates are from the SMR itself

---

## Implementation Notes

### SMR Integration
- **SMR Endpoint:** `GET https://[environment].api.nhs.wales/meds/fhir4/v0/AllergyIntolerance`
- **SMR API Version:** 1.0.31 (supports full AllergyIntolerance resource with history)
- **Patient identification:** SMR requires NHS Number; this API converts the patientId to NHS Number before calling SMR
- **Response mapping:** The SMR response is a FHIR Bundle with AllergyIntolerance resources; transform to the response schema defined above
- **Deduplication:** SMR returns consolidated records; this API passes through the full FHIR bundle without additional consolidation

### Key Transformation Rules
1. **Map FHIR AllergyIntolerance to response schema** — Convert each FHIR resource to the allergy object format
2. **Extract reactions** — Map FHIR `reaction` array to `reactions` with `manifestation` (code/display/system) and `severity`
3. **Preserve metadata** — Retain `recordedDate`, `recordedBy`, `verificationStatus`, `clinicalStatus` from FHIR
4. **Handle federated data** — For GP record resources (identified by URN in Bundle.entry.fullUrl), retain URN as `allergyId`
5. **Date filtering** — Apply `from` and `to` filters after fetching from SMR (server-side filtering on recordedDate)
6. **Inactive filter** — Exclude allergies where `clinicalStatus != 'active'` unless `includeInactive=true`

### Authentication & Authorization
- **Bearer token required** — JWT token from NHS Wales Identity Service
- **Patient access check** — Verify user is authorized to access this patient's record (scope/role check)
- **Audit logging** — Log all allergy history requests for compliance

### Performance Considerations
- **Caching strategy:** Cache SMR response for 5 minutes per patient (consider SMR rate limits)
- **Timeout:** Set SMR request timeout to 10 seconds; return 503 if exceeded
- **Response size:** Limit history to past 10 years by default to avoid oversized payloads

---

## Definition of Done

- [ ] Endpoint implemented per specification
- [ ] All acceptance criteria met
- [ ] Request parameter validation working (NHS Number format, date range, UUID format)
- [ ] Error handling implemented per API-ERROR-HANDLING.md
- [ ] Authentication/authorization verified
- [ ] SMR integration tested against SIT environment
- [ ] Response transformation tested (FHIR → JSON schema)
- [ ] Date filtering tested (from/to parameters)
- [ ] Inactive allergy filtering tested (includeInactive flag)
- [ ] Unit tests passing (80%+ coverage)
- [ ] Integration tests passing (with SMR SIT mock)
- [ ] Response validation tested (against schema)
- [ ] Performance benchmarks met (< 500ms for typical patient)
- [ ] Audit logging implemented
- [ ] API documentation generated (Swagger/OpenAPI)
- [ ] Ready for integration testing with UI story 608696

---

## Related Stories

**Depends on:** 597774 (Current Allergies API)  
**UI Implementation:** 608696 (Allergy History UI)  
**Related:** SMR API documentation (meds-fhir4-v0-1-sit.yaml)

---

## Notes

- This endpoint wraps the SMR `/AllergyIntolerance` FHIR endpoint and transforms the response to Choose Pharmacy's standard API schema
- The SMR API documentation indicates allergies are consolidated (duplicates removed), but the full history with removed records is available via the full FHIR response
- The `allergyId` field may be a UUID or URN depending on the data source (secondary care systems may return federated resources)
- Future enhancements: Add support for updating allergies directly via this endpoint (currently read-only)
