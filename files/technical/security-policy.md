# NovaTech Security Policy

## Scope

This policy applies to all NovaTech employees, contractors, and systems. Compliance is mandatory. Violations may result in disciplinary action up to and including termination.

---

## Access Management

### Principle of Least Privilege
All access — to systems, data, and tooling — must be granted at the minimum level required to perform the job. Access should be request-based, time-limited where possible, and reviewed quarterly.

### Password Policy
- Minimum 16 characters
- No password reuse (last 12 passwords enforced via Okta)
- No password sharing under any circumstances
- All passwords must be stored in 1Password (company account)
- Never write passwords in Slack, email, Notion, or code

### Multi-Factor Authentication
MFA is mandatory for all NovaTech systems. Acceptable second factors:
- Hardware security key (YubiKey — preferred, company-issued on request)
- Authenticator app (1Password, Authy, Google Authenticator)
- SMS is NOT acceptable as an MFA method

### SSO
All internal tools must be accessed via Okta SSO where supported. Direct username/password login to SSO-supported tools is disabled.

---

## Device Security

### Managed Devices
All work must be performed on NovaTech-managed devices enrolled in Jamf (macOS) or Microsoft Intune (Windows/Linux). Personal devices must not be used for work that involves customer data or internal systems.

### Disk Encryption
Full disk encryption is required and enforced at the MDM level. FileVault (macOS) or BitLocker (Windows).

### Screen Lock
Devices must auto-lock after 5 minutes of inactivity. Screen lock password must be set.

### Software Updates
Operating system and browser security updates must be applied within 7 days of release. Jamf will enforce this automatically. Delayed updates block access to company systems.

---

## Data Handling

### Data Classification

| Level | Examples | Handling |
|---|---|---|
| Public | Marketing materials, documentation | No restrictions |
| Internal | Policies, roadmaps, meeting notes | Do not share externally without approval |
| Confidential | Customer data, financial data, source code | Encrypted at rest and in transit. Need-to-know access only. |
| Restricted | Security keys, credentials, PII | Stored only in approved systems (NovaVault, 1Password). Never in email or Slack. |

### Customer Data
Customer data must never be:
- Copied to personal devices or unauthorized services
- Used in non-production environments without anonymization
- Shared externally without a signed DPA (Data Processing Agreement)
- Accessed without a documented business reason

### Data Retention
- Customer data is retained per contractual agreement (typically 2 years)
- Employee data is retained for duration of employment + 7 years (legal requirement)
- Log data: 90 days hot, 2 years cold (S3)

---

## Incident Reporting

Suspected security incidents must be reported immediately to security@novatech.io. This includes:
- Phishing attempts (even unsuccessful ones)
- Lost or stolen devices
- Unauthorized access attempts
- Accidental exposure of sensitive data

Do not attempt to investigate security incidents yourself. Report and wait for guidance from the security team.

---

## Acceptable Use

### Approved Tools
A list of approved SaaS tools is maintained in Notion. Using non-approved tools for work purposes (especially tools that handle data) requires security review. Submit a request in the #security-requests Slack channel.

### Prohibited Activities
- Storing customer data in personal cloud storage (Google Drive personal, Dropbox personal, etc.)
- Installing unapproved browser extensions on work devices
- Connecting to untrusted public WiFi without VPN active
- Using personal email for work communication
- Sharing NovaTech credentials with anyone, including other NovaTech employees

### VPN
Tailscale is NovaTech's VPN solution. It must be active when accessing internal systems from outside the office, including from home. Tailscale is pre-installed on all managed devices.
