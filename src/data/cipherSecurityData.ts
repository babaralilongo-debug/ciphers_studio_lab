import type { CipherId } from '../types/cipher';

export interface CipherRiskItem {
  title: string;
  severity: 'Critical' | 'High' | 'Medium';
  detail: string;
}

export interface CipherRiskControl {
  control: string;
  detail: string;
  standard?: string;
}

export interface CipherSecurityProfile {
  riskRating: string;
  riskTone: 'critical' | 'high' | 'moderate' | 'conditional';
  risksIntro: string;
  risks: CipherRiskItem[];
  riskManagement: CipherRiskControl[];
  idps: {
    overview: string;
    detection: string[];
    prevention: string[];
    alertPattern: string;
  };
  usageSummary: {
    usage: string[];
    applications: string[];
    limitations: string[];
  };
  modernStatus: {
    statusLabel: string;
    statusTone: 'none' | 'indirect' | 'conditional' | 'active';
    verdict: string;
    descendants: { name: string; relation: string }[];
  };
  safety: {
    verdict: string;
    tone: 'unsafe' | 'caution' | 'conditional';
    summary: string;
    safeFor: string[];
    unsafeFor: string[];
  };
}

export const CIPHER_SECURITY_DATA: Record<CipherId, CipherSecurityProfile> = {
  caesar: {
    riskRating: 'Critical Risk',
    riskTone: 'critical',
    risksIntro:
      'Caesar Cipher offers virtually zero confidentiality. An attacker needs only 25 shift attempts or basic letter-frequency analysis to expose plaintext immediately.',
    risks: [
      {
        title: 'Trivial Brute-Force Disclosure',
        severity: 'Critical',
        detail:
          'Only 25 non-trivial shifts exist in the English alphabet; any script or human can read the secret message in under a second.',
      },
      {
        title: 'Frequency & Pattern Leakage',
        severity: 'Critical',
        detail:
          'Common letters (E, T, A, O), word lengths, spaces, and punctuation remain intact, exposing message meaning directly.',
      },
      {
        title: 'False Sense of Security (Obfuscation Mistake)',
        severity: 'High',
        detail:
          'Developers sometimes hide API keys, URLs, or emails with ROT13/Caesar assuming they are encrypted, leading to accidental data breaches.',
      },
      {
        title: 'Zero Integrity & Tamper Resistance',
        severity: 'High',
        detail:
          'Attackers can flip characters in transit or forge valid-looking ciphertexts because no message authentication code (MAC) exists.',
      },
    ],
    riskManagement: [
      {
        control: 'Ban from Production Cryptography',
        detail:
          'Enforce secure-coding policies prohibiting Caesar/ROT13 for secrets, passwords, PII, or network transport.',
        standard: 'OWASP ASVS / CWE-327',
      },
      {
        control: 'Migrate to Authenticated Encryption',
        detail:
          'Replace with AES-256-GCM or ChaCha20-Poly1305 for data protection and Argon2id/bcrypt for password hashing.',
        standard: 'NIST SP 800-175B',
      },
      {
        control: 'Automated Secret Scanning',
        detail:
          'Scan repositories and configuration files for ROT13/base-shifted secrets and weak obfuscation routines during CI/CD.',
        standard: 'DevSecOps Gate',
      },
      {
        control: 'Data Classification & Training',
        detail:
          'Train teams on the difference between encoding/obfuscation (reversible without security) and true cryptography.',
        standard: 'ISO/IEC 27001 A.8.24',
      },
    ],
    idps: {
      overview:
        'An Intrusion Detection and Prevention System (IDPS) cannot rely on Caesar for privacy—instead, it flags ROT13/shifted payloads often used to bypass naive content filters or smuggle malicious strings.',
      detection: [
        'De-obfuscation inspection: IDS engines (e.g., Suricata/Snort) and DLP tools test ROT13/shifted variants of HTTP, DNS, or email payloads against malware and PII signatures.',
        'Static-analysis & SIEM alerts when code commits or outbound logs contain hardcoded Caesar helpers protecting credentials.',
        'Behavioral anomaly alerts when plaintext protocols carry repetitive shifted ASCII strings matching known C2 evasion patterns.',
      ],
      prevention: [
        'IPS/WAF normalization blocks SQLi, XSS, or command-injection payloads disguised with ROT13 or character shifting before reaching application servers.',
        'DLP egress policies quarantine emails or uploads containing sensitive tokens obfuscated with simple alphabetic shifts.',
        'Mandatory TLS 1.3 enforcement drops unencrypted plaintext sessions attempting custom weak substitution schemes.',
      ],
      alertPattern:
        'DLP/IDS Rule: Normalize alphabetic shifts (k=1..25, incl. ROT13) -> match PII/secret regex or exploit signatures -> block & alert SOC.',
    },
    usageSummary: {
      usage: [
        'Classical monoalphabetic shift cipher shifting each letter mod 26.',
        'Introductory teaching example for modular arithmetic and cryptanalysis.',
      ],
      applications: [
        'ROT13 in online forums/newsgroups to hide spoilers or puzzle answers.',
        'Children’s games, escape rooms, and beginner CTF challenges.',
      ],
      limitations: [
        'Tiny keyspace of only 25 meaningful keys.',
        'No diffusion, no authentication, and identical plaintext letters always map identically.',
      ],
    },
    modernStatus: {
      statusLabel: 'No — Educational Only',
      statusTone: 'none',
      verdict:
        'Caesar Cipher is NOT used for real-world security and is NOT a secure component of any modern cryptographic algorithm. Its only surviving practical form is ROT13 (non-security text hiding) and modular shift math as a conceptual stepping stone.',
      descendants: [
        {
          name: 'ROT13',
          relation:
            'Direct special case (k = 13) still used informally to hide spoilers, quiz answers, and puzzle hints.',
        },
        {
          name: 'Vigenère / Stream Addition (mod n)',
          relation:
            'Extends a single fixed shift into a key-dependent rotating shift per character.',
        },
        {
          name: 'AES SubBytes / S-Boxes (Contrast)',
          relation:
            'Modern substitution replaced simple linear shifting with mathematically non-linear lookup tables resistant to frequency and algebraic attacks.',
        },
      ],
    },
    safety: {
      verdict: 'Unsafe for Any Sensitive Data',
      tone: 'unsafe',
      summary:
        'Caesar Cipher provides zero real security against any human or automated attacker. Treat any data wrapped in Caesar or ROT13 as completely public plaintext.',
      safeFor: [
        'Classroom demonstrations of mod-26 math and frequency analysis.',
        'Hiding movie spoilers, riddles, or puzzle clues casually.',
        'Beginner cybersecurity labs and CTF warm-up problems.',
      ],
      unsafeFor: [
        'Passwords, API tokens, or financial/medical information.',
        'Private emails, chat messages, or business documents.',
        'Evading security reviews or protecting production URLs.',
      ],
    },
  },

  hill: {
    riskRating: 'High Risk',
    riskTone: 'high',
    risksIntro:
      'Although Hill Cipher hides single-letter frequencies via 2×2 matrix multiplication, its pure linearity makes it completely breakable whenever an attacker knows or guesses even a few plaintext-ciphertext pairs.',
    risks: [
      {
        title: 'Known-Plaintext Linear Algebra Break',
        severity: 'Critical',
        detail:
          'Just 4 matching plaintext-ciphertext letters (two invertible 2×2 blocks) let an attacker solve K = C · P⁻¹ mod 26 directly.',
      },
      {
        title: 'Non-Invertible Key Failure',
        severity: 'Medium',
        detail:
          'If det(K) shares a factor with 26 (even or 13), no inverse matrix K⁻¹ exists—making decryption mathematically impossible and causing permanent data loss.',
      },
      {
        title: 'Chosen-Plaintext Key Extraction',
        severity: 'High',
        detail:
          'An attacker who can submit two chosen digraphs (e.g., "BA", "AB") immediately reads off the exact columns of the secret key matrix.',
      },
      {
        title: 'Preserved Block Length & Padding Clues',
        severity: 'Medium',
        detail:
          'Fixed 2-letter blocks with predictable padding ("X") reveal message length and enable digraph frequency attacks on 2×2 matrices.',
      },
    ],
    riskManagement: [
      {
        control: 'Strict Key-Invertibility Validation',
        detail:
          'Verify gcd(det(K), 26) = 1 before accepting any matrix key so encrypted records never become permanently undecryptable.',
        standard: 'Input / Key Validation',
      },
      {
        control: 'Replace Linear-Only Ciphers in Production',
        detail:
          'Do not rely on Hill matrices for real confidentiality; migrate to non-linear authenticated ciphers such as AES-GCM or ChaCha20-Poly1305.',
        standard: 'NIST SP 800-38D',
      },
      {
        control: 'Avoid Predictable Headers & Cribs',
        detail:
          'In academic or hybrid demos, omit standard greetings/templates and rotate keys between messages to reduce known-plaintext exposure.',
        standard: 'Key Lifecycle Hygiene',
      },
      {
        control: 'Separate Confidentiality & Integrity',
        detail:
          'Pair encryption with HMAC-SHA256 or AEAD tags in real systems to stop attackers from manipulating ciphertext vectors silently.',
        standard: 'OWASP Crypto Cheat Sheet',
      },
    ],
    idps: {
      overview:
        'IDPS controls focus on preventing custom weak linear ciphers in enterprise traffic, detecting oracle-style chosen-plaintext probing, and protecting key endpoints from abuse.',
      detection: [
        'Protocol inspection detects custom non-standard block-aligned alphabetic payloads bypassing approved TLS/HTTPS channels.',
        'IDS/API anomaly rules spot rapid sequential probe patterns (e.g., chosen-plaintext vectors like "AA", "BA", "AB") targeting encryption endpoints.',
        'SIEM correlation flags applications logging matrix inversion errors or repeated invalid-key events.',
      ],
      prevention: [
        'Rate limiting and WAF throttling block automated chosen-plaintext / known-plaintext oracle probing against encryption services.',
        'Network IPS enforces approved cipher suites (TLS 1.3) and rejects legacy or home-grown cryptographic wrappers at the gateway.',
        'RBAC and KMS controls prevent unauthorized users or services from submitting arbitrary encryption queries with production keys.',
      ],
      alertPattern:
        'API/IDS Rule: Flag >20 rapid short fixed-block encryption queries from one client OR unapproved alphabetic-only crypto headers -> throttle & alert.',
    },
    usageSummary: {
      usage: [
        'Polygraphic substitution cipher encrypting letter blocks via matrix multiplication mod 26.',
        'Historic milestone linking linear algebra and diffusion to cryptography.',
      ],
      applications: [
        'University linear algebra and applied cryptography courses.',
        'Academic image/audio obfuscation prototypes (paired with non-linear chaos or XOR layers).',
      ],
      limitations: [
        'Completely linear transformation—broken trivially by known-plaintext attacks.',
        'Requires invertible integer matrices mod 26 and lacks built-in integrity protection.',
      ],
    },
    modernStatus: {
      statusLabel: 'Indirect — Core Diffusion Principle',
      statusTone: 'indirect',
      verdict:
        'Standalone Hill Cipher is NOT used in modern security standards, but its core mathematical idea—linear matrix multiplication over finite fields to diffuse symbols across a block—is directly embedded inside modern block ciphers like AES.',
      descendants: [
        {
          name: 'AES MixColumns Transformation',
          relation:
            'Multiplies 4-byte state columns by a fixed MDS matrix over GF(2⁸)—a direct finite-field evolution of Hill’s matrix diffusion.',
        },
        {
          name: 'MDS Matrices (Twofish, Serpent, Whirlpool)',
          relation:
            'Use maximum distance separable matrices to achieve optimal diffusion, always paired with non-linear S-boxes to block linear attacks.',
        },
        {
          name: 'Linear & Algebraic Cryptanalysis Research',
          relation:
            'Hill Cipher remains a classic teaching case demonstrating why diffusion alone must be combined with confusion (non-linearity).',
        },
      ],
    },
    safety: {
      verdict: 'Unsafe for Real Security (Linear Exposure)',
      tone: 'unsafe',
      summary:
        'Hill Cipher resists naive single-letter frequency counting better than Caesar, yet collapses instantaneously under known-plaintext math. Never use it alone to protect sensitive information.',
      safeFor: [
        'Teaching matrix multiplication, determinants, and modular inverses.',
        'Demonstrating why modern ciphers need non-linear S-boxes.',
        'Academic CTF problems and paper exercises.',
      ],
      unsafeFor: [
        'Real-world communications, databases, or cloud storage.',
        'Any environment where attackers know standard headers or file formats.',
        'Security-critical image/data encryption without proven AEAD.',
      ],
    },
  },

  'rail-fence': {
    riskRating: 'Critical Risk',
    riskTone: 'critical',
    risksIntro:
      'Rail Fence Cipher only rearranges characters along a shallow zigzag path without altering letter values. Any realistic rail count can be exhaustively checked in milliseconds.',
    risks: [
      {
        title: 'Extremely Small Keyspace',
        severity: 'Critical',
        detail:
          'Typical rail counts (k = 2 to 10) yield fewer than a dozen possible keys, allowing instant brute-force decryption without knowing the key.',
      },
      {
        title: '100% Preserved Character Frequencies',
        severity: 'Critical',
        detail:
          'Every letter, space, digit, and punctuation mark appears unchanged in the ciphertext—only positions shift.',
      },
      {
        title: 'Predictable Periodic Structure',
        severity: 'High',
        detail:
          'The repeating wave period 2(k−1) reveals exact rail boundaries and leaks adjacent letter fragments under simple inspection.',
      },
      {
        title: 'Zero Authentication & Fragile Alignment',
        severity: 'High',
        detail:
          'Dropping or injecting a single character corrupts the entire zigzag reconstruction, and tampering goes undetected without a checksum or MAC.',
      },
    ],
    riskManagement: [
      {
        control: 'Restrict to Educational & Non-Sensitive Use',
        detail:
          'Document clearly that Rail Fence provides visual scrambling only—not confidentiality—and prohibit it in production apps.',
        standard: 'OWASP Crypto Standards',
      },
      {
        control: 'Adopt Modern Standard Encryption',
        detail:
          'Protect sensitive messages and files with AES-256-GCM or ChaCha20-Poly1305 inside TLS 1.3 or vetted libraries.',
        standard: 'NIST SP 800-175B',
      },
      {
        control: 'Protect Message Integrity',
        detail:
          'Add SHA-256 checksums or authenticated encryption tags in real workflows so lost or tampered bytes are detected immediately.',
        standard: 'ISO/IEC 27001 A.8.24',
      },
      {
        control: 'Use Cryptographic Code Reviews',
        detail:
          'Flag custom permutation/transposition loops during peer review so developers never mistake visual scrambling for encryption.',
        standard: 'CWE-327 Mitigation',
      },
    ],
    idps: {
      overview:
        'IDPS systems treat Rail Fence text as plaintext obfuscation rather than true encryption, helping spot filter-evasion attempts and enforcing strong transport encryption.',
      detection: [
        'IDS/DLP normalization checks suspiciously scrambled natural-language messages (normal English letter frequency + low index of coincidence anomalies).',
        'Entropy monitoring in SIEM flags outbound text with standard ASCII English distributions bypassing policy filters.',
        'Code/CI scanning detects deprecated hand-rolled transposition routines replacing real TLS/encryption SDKs.',
      ],
      prevention: [
        'DLP gateways block outbound sensitive documents even when scrambled via simple character permutation.',
        'IPS policies drop unencrypted legacy channels and mandate authenticated TLS 1.2+/1.3 tunnels across corporate networks.',
        'Input validation and WAF filters inspect normalized payloads to stop obfuscated injection attempts.',
      ],
      alertPattern:
        'DLP/IDS Rule: English letter frequency match with scrambled word boundaries -> run fast k=2..10 rail reconstruction -> alert on restricted keywords.',
    },
    usageSummary: {
      usage: [
        'Classical zigzag transposition cipher controlled by rail count k ≥ 2.',
        'Beginner-friendly illustration of reordering symbols (transposition) vs replacing symbols (substitution).',
      ],
      applications: [
        'Historical field notes, scytale-style messaging analogies, and classroom exercises.',
        'Puzzles, escape rooms, and introductory CTF cryptography tracks.',
      ],
      limitations: [
        'Keyspace is limited by message length and practically tiny (often k = 2..10).',
        'Preserves exact letter frequencies and breaks instantly under automated search.',
      ],
    },
    modernStatus: {
      statusLabel: 'No — Educational Only',
      statusTone: 'none',
      verdict:
        'Rail Fence Cipher is NOT used in production systems today and is NOT directly embedded in modern encryption standards. It serves conceptually to introduce permutation/interleaving before studying stronger transposition and block-cipher diffusion.',
      descendants: [
        {
          name: 'Block Interleaving (Telecom / Error Correction)',
          relation:
            'Writing bits row-by-row and reading column-by-column/diagonally survives in wireless/storage FEC to spread burst errors—for reliability, not secrecy.',
        },
        {
          name: 'Columnar & Double Columnar Transposition',
          relation:
            'Replace fixed zigzag bounce patterns with keyword-ordered column permutations.',
        },
        {
          name: 'AES ShiftRows / P-Boxes (Conceptual Cousin)',
          relation:
            'Modern permutations rearrange bytes/bits across rounds while paired with strong non-linear S-boxes.',
        },
      ],
    },
    safety: {
      verdict: 'Unsafe — Visual Scrambling Only',
      tone: 'unsafe',
      summary:
        'Rail Fence offers virtually no protection beyond hiding text from a casual glance for a few seconds. Do not use it for private or confidential communication.',
      safeFor: [
        'Teaching basic transposition concepts and grid indexing.',
        'Puzzles, games, and introductory coding practice.',
        'Demonstrating round-trip space preservation visually.',
      ],
      unsafeFor: [
        'Any personal, academic, financial, or corporate secrets.',
        'Bypassing DLP or protecting API keys/credentials.',
        'Long-term storage or network transmission.',
      ],
    },
  },

  'single-columnar': {
    riskRating: 'High Risk',
    riskTone: 'high',
    risksIntro:
      'Single Columnar Transposition improves over Rail Fence by introducing a keyword permutation, but one pass leaves vertical column fragments exposed to anagramming and automated n-gram scoring.',
    risks: [
      {
        title: 'Column-Slice Anagramming Attack',
        severity: 'Critical',
        detail:
          'Once an attacker guesses the column count (often via message-length factors), rearranging vertical strips side-by-side reconstructs common words rapidly.',
      },
      {
        title: 'Key Reuse & Multiple Anagramming',
        severity: 'Critical',
        detail:
          'Encrypting two messages of the same length with the same keyword lets attackers align and solve both ciphertexts simultaneously.',
      },
      {
        title: 'Unchanged Letter Frequencies & Space Leakage',
        severity: 'High',
        detail:
          'Single-letter counts remain identical to plaintext, and padding characters (such as "_") directly reveal grid dimensions and row counts.',
      },
      {
        title: 'Low Error Tolerance & No Integrity',
        severity: 'High',
        detail:
          'One dropped or inserted character misaligns every subsequent column during decryption, and forged modifications cannot be verified.',
      },
    ],
    riskManagement: [
      {
        control: 'Prohibit Standalone Use for Real Secrets',
        detail:
          'Replace single-pass columnar transposition with AES-GCM or ChaCha20-Poly1305 for any real confidentiality requirement.',
        standard: 'NIST SP 800-175B',
      },
      {
        control: 'Never Reuse Keys Across Equal Lengths',
        detail:
          'When studied or tested, rotate keywords per message and avoid predictable dictionary words or fixed headers.',
        standard: 'Key Hygiene Policy',
      },
      {
        control: 'Use Random Padding (Not Visible Markers)',
        detail:
          'Real designs avoid predictable trailing underscores ("_") that leak exact grid fullness and original plaintext lengths.',
        standard: 'Traffic-Analysis Defense',
      },
      {
        control: 'Upgrade to Product Ciphers',
        detail:
          'Pair diffusion (transposition) with strong confusion (substitution) across many rounds—which modern block ciphers standardize.',
        standard: 'Shannon Confusion/Diffusion',
      },
    ],
    idps: {
      overview:
        'IDPS controls detect legacy or custom transposition protocols disguised on plaintext channels and prevent attackers from leveraging weak cryptography against enterprise data.',
      detection: [
        'DLP content analytics compare character-frequency profiles against normal language distributions to spot transposed sensitive text.',
        'IDS rules alert on non-TLS outbound payloads containing recurring grid-padding characters or fixed rectangular block sizes.',
        'Endpoint & repository scanners alert when developers implement custom keyword-sorting encryption instead of approved libraries.',
      ],
      prevention: [
        'Policy-enforcing IPS gateways block unapproved custom cryptographic traffic and require TLS 1.3 with AEAD cipher suites.',
        'DLP quarantine rules hold files exhibiting anomalous whitespace/padding patterns until reviewed.',
        'Automated build pipelines fail deployments that introduce weak classical ciphers (CWE-327).',
      ],
      alertPattern:
        'DLP/SIEM Rule: High English IoC (~0.067) + abnormal "_" padding frequency + non-standard framing -> flag possible columnar transposition egress.',
    },
    usageSummary: {
      usage: [
        'One-pass grid transposition governed by alphabetical ranking of a keyword.',
        'Intermediate classical cipher bridging simple rail zigzags and double transposition.',
      ],
      applications: [
        'Historical diplomatic/military dispatches prior to double-transposition upgrades.',
        'Cryptography courses, anagramming labs, and CTF puzzles.',
      ],
      limitations: [
        'Broken swiftly via divisor-based column guessing and digraph/trigraph scoring.',
        'Preserves single-letter frequencies and leaks grid geometry when incomplete.',
      ],
    },
    modernStatus: {
      statusLabel: 'Indirect — Permutation Building Block',
      statusTone: 'indirect',
      verdict:
        'Single Columnar Transposition is NOT used directly in modern security protocols. However, its concept of key-controlled permutation tables directly inspired P-boxes and multi-round diffusion layers in modern symmetric ciphers.',
      descendants: [
        {
          name: 'Double Columnar & VIC Cipher',
          relation:
            'Historic upgrades stacking two independent column permutations (plus substitution in VIC) to defeat single-pass anagramming.',
        },
        {
          name: 'DES / Present P-Boxes',
          relation:
            'Bit-level permutation layers rearrange outputs across blocks to spread local changes widely.',
        },
        {
          name: 'Matrix / Byte Interleavers',
          relation:
            'Used in modern signal processing and communications for error resilience (not encryption secrecy).',
        },
      ],
    },
    safety: {
      verdict: 'Unsafe Against Modern Computers',
      tone: 'unsafe',
      summary:
        'Single Columnar Transposition can stall casual manual reading briefly, but modern scripts recover the keyword and plaintext in seconds using n-gram statistics.',
      safeFor: [
        'Teaching rectangular grid padding and keyword ranking algorithms.',
        'Introductory cryptanalysis and anagramming practice.',
        'Non-sensitive puzzles and quiz challenges.',
      ],
      unsafeFor: [
        'Sensitive messages, credentials, or personal data.',
        'Repeated communication with the same keyword.',
        'Any regulated industry workflow (HIPAA, PCI-DSS, GDPR).',
      ],
    },
  },

  'double-columnar': {
    riskRating: 'High Risk (Modern) / Moderate (Manual)',
    riskTone: 'high',
    risksIntro:
      'Double Columnar Transposition was extraordinarily strong against pencil-and-paper cryptanalysts in WWI/WWII, yet modern heuristic solvers (hill climbing, simulated annealing, and Lasry’s 2013 divide-and-conquer attack) break standalone double transposition within seconds to minutes.',
    risks: [
      {
        title: 'Automated Heuristic & Divide-and-Conquer Breaks',
        severity: 'Critical',
        detail:
          'Modern software tests thousands of permutations per second using quadgram/trigram scoring, breaking even long dual-key messages automatically.',
      },
      {
        title: 'Catastrophic Key Reuse (Multiple Anagramming)',
        severity: 'Critical',
        detail:
          'Two equal-length ciphertexts encrypted with identical Key 1 / Key 2 pairs allow side-by-side column alignment that collapses both messages.',
      },
      {
        title: 'Unchanged Single-Letter Frequencies & Padding Leaks',
        severity: 'High',
        detail:
          'Because symbols are never substituted, exact character counts survive, and repeated padding characters ("_") leak intermediate grid boundaries.',
      },
      {
        title: 'No Integrity / Zero Error Tolerance',
        severity: 'High',
        detail:
          'A single missing or modified character in either pass scrambles the entire decryption output with zero tamper-detection tags.',
      },
    ],
    riskManagement: [
      {
        control: 'Use Modern Authenticated Ciphers for Real Data',
        detail:
          'Deploy AES-256-GCM, ChaCha20-Poly1305, or XChaCha20-Poly1305 for any real-world confidentiality and integrity requirement.',
        standard: 'NIST SP 800-38D / RFC 8439',
      },
      {
        control: 'Strict One-Time Key & Coprime Length Policy',
        detail:
          'If used in exercises or research, enforce long, unrelated, coprime-length keywords and never reuse a key pair across equal-length messages.',
        standard: 'Historical Field Doctrine',
      },
      {
        control: 'Combine Confusion + Diffusion',
        detail:
          'Never deploy pure transposition alone; modern cryptography always mixes non-linear substitution with multi-round permutation.',
        standard: 'Shannon Product Cipher Model',
      },
      {
        control: 'Verify Integrity Before Decryption',
        detail:
          'Wrap transmitted ciphertexts with HMAC/AEAD authentication so dropped or altered bytes fail safely before corrupting output.',
        standard: 'ISO/IEC 27001 A.8.24',
      },
    ],
    idps: {
      overview:
        'Enterprise IDPS systems guard against unapproved custom ciphers carrying sensitive data, monitor anomalous entropy/length patterns, and enforce authenticated modern transport protocols.',
      detection: [
        'DLP & traffic profiling detect high-English-IoC payloads paired with non-standard padding symbols ("_") or repeated fixed-length segments.',
        'SIEM rules alert on repeated outbound messages sharing identical byte lengths over unencrypted custom channels (possible key-reuse risk).',
        'Static/SAST scanners flag custom double-transposition implementations substituted for vetted cryptographic libraries.',
      ],
      prevention: [
        'Network IPS enforces TLS 1.3 and blocks custom plaintext-tunneling protocols carrying obfuscated enterprise records.',
        'Data Loss Prevention blocks exfiltration of sensitive assets disguised via manual or scripted transposition.',
        'Key-management policies and automated compliance checks prohibit classical hand ciphers in production.',
      ],
      alertPattern:
        'IDS/DLP Rule: Detect repeated equal-length scrambled ASCII blocks + standard English letter distribution -> quarantine & flag custom-crypto policy violation.',
    },
    usageSummary: {
      usage: [
        'Two consecutive columnar transpositions (Doppelwürfel) using two independent keywords.',
        'Historically one of the strongest manual pencil-and-paper field ciphers ever deployed.',
      ],
      applications: [
        'WWI/WWII military/resistance networks requiring zero physical cipher machines.',
        'Cryptography education, CTF competitions, and classic manual obfuscation hobbies.',
      ],
      limitations: [
        'Broken by modern heuristic algorithms and divide-and-conquer attacks in seconds/minutes.',
        'Labor-intensive by hand, preserves letter frequencies, and offers zero authentication.',
      ],
    },
    modernStatus: {
      statusLabel: 'Indirect — Multi-Round Diffusion Concept',
      statusTone: 'indirect',
      verdict:
        'Standalone Double Columnar Transposition is NOT part of active modern standards and is obsolete for real security. However, its core insight—applying multiple keyed rounds of permutation—lives on inside every modern block cipher (product cipher design).',
      descendants: [
        {
          name: 'VIC Cipher (Cold War Descendant)',
          relation:
            'Soviet hand cipher pairing straddling checkerboard substitution with double and disrupted transpositions.',
        },
        {
          name: 'Modern Block Ciphers (AES, DES, Serpent)',
          relation:
            'Apply 10–16+ rounds of byte/bit permutations (ShiftRows, P-boxes) combined with strong non-linear S-boxes.',
        },
        {
          name: 'Academic Hybrid IoT Proposals',
          relation:
            'Occasional research papers combine transposition with XOR or chaotic maps, though vetted AEAD standards remain strongly preferred.',
        },
      ],
    },
    safety: {
      verdict: 'Unsafe Against Modern Automated Attacks',
      tone: 'caution',
      summary:
        'Double Columnar is tough for a human solving with pencil and paper, making it historically impressive—but it is obsolete against modern computers and unsafe for sensitive data.',
      safeFor: [
        'Deepening understanding of product ciphers and multi-round diffusion.',
        'Historical intelligence studies and advanced CTF puzzles.',
        'Casual offline obfuscation of non-critical personal hints.',
      ],
      unsafeFor: [
        'Production apps, APIs, databases, or cloud backups.',
        'Sensitive legal, financial, medical, or enterprise records.',
        'Multiple messages reusing the same pair of keywords.',
      ],
    },
  },

  otp: {
    riskRating: 'Low Risk (Strict Rules Only)',
    riskTone: 'conditional',
    risksIntro:
      'Mathematically, the One-Time Pad is the only cipher proven to have perfect secrecy—yet in practice almost all OTP failures come from broken randomness, accidental key reuse (Two-Time Pad), or insecure key distribution.',
    risks: [
      {
        title: 'Catastrophic Two-Time Pad (Key Reuse)',
        severity: 'Critical',
        detail:
          'Reusing even a segment of a pad across two messages exposes C1 − C2 = P1 − P2, stripping away perfect secrecy completely (as exploited in the Venona project).',
      },
      {
        title: 'Weak / Non-Random Key Generation',
        severity: 'Critical',
        detail:
          'Generating pads with predictable PRNGs (like Math.random()), English words, or repeating patterns destroys Shannon’s security guarantee.',
      },
      {
        title: 'Key Distribution & Storage Exposure',
        severity: 'High',
        detail:
          'A 1 GB file requires a 1 GB offline secret key securely delivered to both parties—every extra copy multiplies theft and leakage risk.',
      },
      {
        title: 'Malleability & No Authentication',
        severity: 'High',
        detail:
          'Pure OTP provides confidentiality only: an attacker who flips a ciphertext letter shifts the decrypted letter predictably unless paired with an information-theoretic MAC (e.g., Wegman-Carter).',
      },
    ],
    riskManagement: [
      {
        control: 'Use Hardware / Cryptographic CSPRNG Only',
        detail:
          'Generate pad material strictly via OS CSPRNG (crypto.getRandomValues) or certified hardware TRNGs—never weak pseudo-random formulas.',
        standard: 'NIST SP 800-90A/B',
      },
      {
        control: 'Enforce Strict Zero-Reuse & Secure Destruction',
        detail:
          'Track exact byte/letter offsets consumed, mark pads used atomically, and zeroize key material immediately after encryption/decryption.',
        standard: 'One-Time Key Lifecycle',
      },
      {
        control: 'Add Message Authentication',
        detail:
          'Pair OTP with a one-time MAC (Wegman-Carter) or HMAC in practical hybrids to detect active tampering before trusting plaintext.',
        standard: 'Authenticated Encryption',
      },
      {
        control: 'Use AES-256 / TLS 1.3 for Scalable Systems',
        detail:
          'Reserve true OTP only for rare offline/ultra-high-assurance niches; use AES-256-GCM or ChaCha20-Poly1305 for everyday scalable security.',
        standard: 'NIST SP 800-175B',
      },
    ],
    idps: {
      overview:
        'IDPS systems cannot mathematically crack a properly implemented OTP ciphertext, so defensive monitoring focuses on preventing key reuse, protecting key storage, and validating transport integrity.',
      detection: [
        'SIEM/audit alerts trigger immediately if the same pad ID or starting offset is accessed more than once.',
        'File Integrity Monitoring (FIM) and endpoint IDS alert on unauthorized reads, copies, or backups of stored pad files.',
        'Traffic anomaly checks detect mismatched message lengths, truncated frames, or repeated headers that hint at pad-management bugs.',
      ],
      prevention: [
        'HSM / hardware key vaults enforce single-use offset increments and prevent raw pad export by unprivileged accounts.',
        'Authenticated framing (MAC verification) drops tampered ciphertext packets at the IPS/application boundary before decryption.',
        'Strict physical and air-gapped access controls guard offline key generation and courier distribution workflows.',
      ],
      alertPattern:
        'KMS/SIEM Rule: Alert CRITICAL if pad_id + offset_range overlaps any previously consumed record -> immediately revoke & rotate pad.',
    },
    usageSummary: {
      usage: [
        'Combines each plaintext letter with an independent, truly random key letter mod 26 (or XOR per bit).',
        'Shannon-proven benchmark for perfect, information-theoretic secrecy.',
      ],
      applications: [
        'Historic Moscow–Washington hotline and high-classification diplomatic traffic.',
        'Theoretical benchmark for stream ciphers and Quantum Key Distribution (QKD) outputs.',
      ],
      limitations: [
        'Key must be at least as long as the plaintext, truly random, secret, and used strictly once.',
        'Impractical for web/mobile scale due to massive offline key distribution overhead.',
      ],
    },
    modernStatus: {
      statusLabel: 'Conditional — Theoretical & Niche Active Use',
      statusTone: 'conditional',
      verdict:
        'True OTP is STILL used in ultra-sensitive niche links (often paired with Quantum Key Distribution, QKD) and serves as the exact mathematical blueprint behind every modern stream cipher (which approximates a one-time pad with a CSPRNG keystream).',
      descendants: [
        {
          name: 'QKD + OTP Systems (BB84 / E91)',
          relation:
            'Quantum Key Distribution generates fresh shared random bits over fiber/satellite links and combines them directly via OTP.',
        },
        {
          name: 'Modern Stream Ciphers (ChaCha20, AES-CTR)',
          relation:
            'Expand a short 256-bit key + unique nonce into a pseudo-random keystream mimicking OTP without 1:1 key shipping.',
        },
        {
          name: 'Secret Sharing & Masking Schemes',
          relation:
            'Use random one-time pads to blind sensitive data in threshold cryptography and side-channel-resistant hardware.',
        },
      ],
    },
    safety: {
      verdict: 'Safe ONLY With Perfect Key Hygiene',
      tone: 'conditional',
      summary:
        'If all four Shannon rules hold—truly random key, length ≥ message, never reused, completely secret—OTP is mathematically unbreakable even against quantum computers. Break even ONE rule, and it fails catastrophically.',
      safeFor: [
        'Demonstrating Shannon’s perfect secrecy and Two-Time Pad failures.',
        'Ultra-sensitive short offline messages with verified TRNG pads.',
        'QKD-backed specialized diplomatic or defense links.',
      ],
      unsafeFor: [
        'Everyday web apps where key distribution is infeasible.',
        'Any workflow reusing pads or using weak PRNGs.',
        'Unauthenticated channels without integrity checks.',
      ],
    },
  },

  xor: {
    riskRating: 'Critical (Repeating Key) / Foundation (Inside AEAD)',
    riskTone: 'moderate',
    risksIntro:
      'XOR itself is a neutral, reversible bitwise gate—not a standalone cipher. When paired with a short repeating key, it fails quickly via Hamming distance and known-plaintext recovery; when paired with a cryptographic keystream (ChaCha20/AES-CTR), it secures the modern internet.',
    risks: [
      {
        title: 'Repeating-Key Length & Frequency Recovery',
        severity: 'Critical',
        detail:
          'Short repeating keys leak their length via normalized Hamming distance (Kasiski/IoC style), reducing decryption to multiple single-byte XOR problems.',
      },
      {
        title: 'Instant Known-Plaintext Key Leakage',
        severity: 'Critical',
        detail:
          'Because XOR is self-inverse, knowing any plaintext snippet reveals the exact key bytes immediately: P ⊕ C = K.',
      },
      {
        title: 'Bit-Flipping & Malleability Attack',
        severity: 'High',
        detail:
          'Without a MAC or AEAD tag, flipping any bit in the ciphertext flips the exact same bit in the decrypted plaintext silently (e.g., changing "0" to "1" or "$100" to "$900").',
      },
      {
        title: 'Non-Printable Control Byte Corruption',
        severity: 'Medium',
        detail:
          'Raw XOR outputs frequently contain 0x00–0x1F control bytes; storing them as plain strings instead of Hex/Base64 corrupts or truncates data.',
      },
    ],
    riskManagement: [
      {
        control: 'Never Use Repeating-Key XOR for Secrets',
        detail:
          'Replace static/repeating XOR scripts with vetted AEAD libraries (AES-256-GCM or ChaCha20-Poly1305) generating unique per-message nonces.',
        standard: 'RFC 8439 / NIST SP 800-38D',
      },
      {
        control: 'Always Authenticate Ciphertext (Stop Bit-Flipping)',
        detail:
          'Pair stream-style XOR encryption with Poly1305, GHASH, or HMAC-SHA256 so any tampered byte is rejected prior to processing.',
        standard: 'OWASP Crypto Cheat Sheet',
      },
      {
        control: 'Encode Binary Output Safely',
        detail:
          'Always serialize raw XOR byte arrays using hexadecimal or Base64 encoding to prevent null-byte truncation and charset corruption.',
        standard: 'Safe Serialization',
      },
      {
        control: 'Strict Nonce Uniqueness',
        detail:
          'In modern XOR-based stream modes (CTR/ChaCha20), never reuse the same (key, nonce) pair—reuse recreates the fatal Two-Time Pad leak.',
        standard: 'NIST SP 800-38A',
      },
    ],
    idps: {
      overview:
        'Single-byte and repeating-key XOR are widely used by malware authors to hide strings and command-and-control traffic—making XOR detection a core daily capability of modern IDPS and EDR tools.',
      detection: [
        'IDS/IPS engines (Suricata/Snort) include built-in single-byte/multi-byte XOR brute-force transforms to inspect suspicious HTTP/TCP streams for hidden PE headers ("MZ") or shellcode.',
        'EDR and malware sandboxes flag repeating XOR loops inside binaries as probable payload unpacking or string-deobfuscation stubs.',
        'DLP & SIEM anomaly checks spot constant-period byte histograms or unapproved binary payloads outside standard TLS tunnels.',
      ],
      prevention: [
        'Next-gen IPS blocks known malware C2 beacons after dynamically de-XORing obfuscated packet payloads in memory.',
        'Endpoint protection quarantines executables containing suspicious XOR-encoded embedded payloads matching YARA rules.',
        'Zero-trust network policies enforce TLS 1.3 and drop unrecognized custom-obfuscated egress streams.',
      ],
      alertPattern:
        'IDS/YARA Rule: Test sliding 1–4 byte XOR keys on non-TLS high-entropy streams -> alert & drop if decoded bytes match "MZ", "http://", or C2 signatures.',
    },
    usageSummary: {
      usage: [
        'Fundamental self-inverse bitwise gate: (P ⊕ K) ⊕ K = P.',
        'Used with hexadecimal output in this lab to safely display raw encrypted bytes.',
      ],
      applications: [
        'Core mixing layer inside modern stream ciphers, block-cipher modes, RAID parity, and checksums.',
        'Low-level obfuscation (non-secure) and educational binary logic labs.',
      ],
      limitations: [
        'Repeating short keys collapse instantly under known-plaintext and Hamming-distance analysis.',
        'Provides zero tamper protection on its own (trivial bit-flipping).',
      ],
    },
    modernStatus: {
      statusLabel: 'Yes — Core Primitive in Modern Crypto',
      statusTone: 'active',
      verdict:
        'Repeating-key XOR is obsolete and insecure, BUT the bitwise XOR gate itself IS actively used at the heart of nearly every modern symmetric cipher and secure internet protocol today—always driven by a cryptographically strong keystream and paired with authentication.',
      descendants: [
        {
          name: 'AES-CTR & AES-GCM (TLS 1.3)',
          relation:
            'XOR plaintext bytes with AES-generated counter keystream blocks; GCM adds GHASH authentication to stop bit-flipping.',
        },
        {
          name: 'ChaCha20-Poly1305',
          relation:
            'XORs plaintext directly with a fast ARX-generated 256-bit keystream and authenticates output via Poly1305.',
        },
        {
          name: 'Feistel Networks, Masks & RAID Parity',
          relation:
            'DES/Blowfish round keys, One-Time Pad binary mixing, side-channel blinding, and storage parity all depend on XOR.',
        },
      ],
    },
    safety: {
      verdict: 'Unsafe With Repeating Keys — Safe Inside AEAD',
      tone: 'conditional',
      summary:
        'Simple repeating-key XOR is completely unsafe for protecting secrets and is frequently flagged by security tools. However, XOR executed against a unique, non-repeating CSPRNG/block-cipher keystream with authentication (e.g., AES-GCM, ChaCha20-Poly1305) is the gold standard of modern encryption.',
      safeFor: [
        'Learning binary representation, truth tables, and hexadecimal encoding.',
        'Inside vetted AEAD modes (AES-GCM, ChaCha20-Poly1305) with unique nonces.',
        'RAID parity calculations, checksums, and non-secret masking.',
      ],
      unsafeFor: [
        'Encrypting passwords, files, or API keys with a short repeating key.',
        'Transmitting confidential data without a MAC/authentication tag.',
        'Storing raw XOR binary output in unencoded text fields.',
      ],
    },
  },
};
