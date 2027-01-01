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
      'Although Hill Cipher hides single-letter frequencies via 2×2 or 3×3 matrix multiplication, its pure linearity makes it completely breakable whenever an attacker knows or guesses even a few plaintext-ciphertext pairs.',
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

  playfair: {
    riskRating: 'High Risk',
    riskTone: 'high',
    risksIntro:
      'Playfair masks single-letter frequencies by encrypting digraph pairs on a 5×5 grid, yet modern simulated-annealing solvers recover the keyword square and plaintext in seconds from short messages.',
    risks: [
      {
        title: 'Digraph Frequency & Reversal Leakage',
        severity: 'Critical',
        detail:
          'Common 2-letter pairs (TH, HE, ER, IN) dominate English ciphertexts, and symmetric rectangle swaps leak reversed pairs (AB↔BA).',
      },
      {
        title: 'Zero Double-Letter Fingerprinting',
        severity: 'High',
        detail:
          'A Playfair ciphertext can never contain identical adjacent letters inside a pair (AA, LL, EE), exposing the algorithm immediately.',
      },
      {
        title: 'Automated Grid Reconstruction',
        severity: 'Critical',
        detail:
          'Simulated annealing and hill-climbing algorithms swap cells inside a candidate 5×5 matrix and crack typical messages within seconds.',
      },
      {
        title: 'I/J Lossiness & Zero Integrity',
        severity: 'Medium',
        detail:
          'Merging I/J and injecting X fillers introduces ambiguity, while lack of authentication lets attackers alter pairs undetected.',
      },
    ],
    riskManagement: [
      {
        control: 'Ban Classical Grids From Production',
        detail:
          'Use Playfair strictly in classrooms/puzzles; deploy AES-256-GCM or ChaCha20-Poly1305 for real confidentiality.',
        standard: 'NIST SP 800-175B',
      },
      {
        control: 'Never Reuse Keyword Squares',
        detail:
          'In educational labs, rotate keywords across messages and eliminate repeated standard headers or greetings.',
        standard: 'Key Hygiene Policy',
      },
      {
        control: 'Add Modern Authentication in Real Apps',
        detail:
          'Protect real messages with AEAD tags so modified blocks are rejected before parsing.',
        standard: 'OWASP ASVS',
      },
      {
        control: 'Secure Code Review Checks',
        detail:
          'Detect custom 5×5 matrix substitution routines during SAST/code review so obfuscation is never mistaken for encryption.',
        standard: 'CWE-327 Mitigation',
      },
    ],
    idps: {
      overview:
        'Enterprise IDPS systems treat Playfair-encoded traffic as weak obfuscation, flagging alphabetic-only even-length payloads lacking double-letter pairs on unencrypted channels.',
      detection: [
        'Statistical IDS/DLP checks notice even-length uppercase alphabetic blocks with zero doubled digraphs (classic Playfair signature).',
        'Repository scanners alert on custom 5×5 matrix builders replacing approved cryptographic libraries.',
        'SIEM anomalies flag repeated uppercase-only custom messages bypassing TLS.',
      ],
      prevention: [
        'Network IPS mandates TLS 1.3 and drops unapproved plaintext/obfuscated protocols carrying corporate records.',
        'DLP egress filters quarantine suspicious encoded attachments or emails violating data-protection policies.',
        'CI/CD policy gates block deployment of legacy/classical substitution ciphers.',
      ],
      alertPattern:
        'DLP/IDS Rule: Uppercase A–Z even-length stream + 0% doubled digraphs + missing J characters -> flag possible Playfair obfuscation.',
    },
    usageSummary: {
      usage: [
        'Keyword-generated 5×5 grid cipher transforming 2-letter pairs (digraphs).',
        'Classic bridge between single-letter substitution and modern block ciphers.',
      ],
      applications: [
        'Historical Boer War, WWI, and WWII tactical field communications.',
        'Cryptography courses, puzzle hunts, and CTF competitions.',
      ],
      limitations: [
        'Cracked quickly by digraph statistics and simulated annealing solvers.',
        'Ambiguous I/J merging, X-padding distortion, and zero integrity protection.',
      ],
    },
    modernStatus: {
      statusLabel: 'No — Historical & Educational',
      statusTone: 'none',
      verdict:
        'Playfair Cipher is NOT used in modern security standards and is NOT part of modern cryptographic algorithms, though its idea of grouping symbols into blocks conceptually foreshadowed modern block ciphers.',
      descendants: [
        {
          name: 'Two-Square / Four-Square Ciphers',
          relation:
            'Classical multi-grid upgrades aiming to reduce Playfair symmetry—still obsolete today.',
        },
        {
          name: 'Hill Cipher (Polygraphic Math)',
          relation:
            'Replaced visual 5×5 pair lookups with algebraic matrix multiplication over mod 26.',
        },
        {
          name: 'AES-128 / 256 Block Ciphers',
          relation:
            'Modern block ciphers operate on 128-bit binary blocks across many non-linear rounds.',
        },
      ],
    },
    safety: {
      verdict: 'Unsafe Against Modern Solvers',
      tone: 'unsafe',
      summary:
        'Playfair slows down casual human readers far more than Caesar, yet modern scripts crack the 5×5 key square in seconds. Use it solely for learning and puzzles.',
      safeFor: [
        'Teaching digraph substitution and multi-symbol block concepts.',
        'Historical military cryptography studies and CTF challenges.',
        'Recreational word puzzles and escape rooms.',
      ],
      unsafeFor: [
        'Passwords, API keys, or personal/financial records.',
        'Corporate communications or regulatory workloads.',
        'Long messages where digraph patterns accumulate rapidly.',
      ],
    },
  },

  vernam: {
    riskRating: 'Low Risk (Strict Rules) / Critical (If Reused)',
    riskTone: 'conditional',
    risksIntro:
      'A true non-repeating Vernam cipher with a truly random key at least as long as the message offers perfect secrecy—yet reusing keys, recycling key tapes, or using predictable PRNGs breaks it catastrophically.',
    risks: [
      {
        title: 'Two-Time Pad Key Reuse',
        severity: 'Critical',
        detail:
          'Using the same Vernam key on two messages exposes C1 ⊕ C2 = P1 ⊕ P2, letting attackers crib-drag both plaintexts instantly.',
      },
      {
        title: 'Predictable / Non-Random Key Generation',
        severity: 'Critical',
        detail:
          'If keys come from weak PRNGs or repeating words instead of true entropy/CSPRNG, the perfect-secrecy guarantee vanishes completely.',
      },
      {
        title: 'Malleability & Bit-Flipping',
        severity: 'High',
        detail:
          'Pure XOR stream mixing provides no authentication: flipping a ciphertext bit flips the identical plaintext bit undetected.',
      },
      {
        title: '1:1 Key Distribution Exposure',
        severity: 'High',
        detail:
          'Delivering and storing random keys as large as every message creates severe physical and operational theft risks.',
      },
    ],
    riskManagement: [
      {
        control: 'Generate Keys With CSPRNG / TRNG Only',
        detail:
          'Use OS CSPRNG (crypto.getRandomValues / secrets) or hardware TRNGs—never weak pseudo-random formulas or human words.',
        standard: 'NIST SP 800-90A/B',
      },
      {
        control: 'Atomic Single-Use Tracking & Zeroization',
        detail:
          'Enforce strict key-offset consumption tracking and overwrite/destroy used key bytes immediately.',
        standard: 'One-Time Key Lifecycle',
      },
      {
        control: 'Attach Authentication (MAC / AEAD)',
        detail:
          'Pair Vernam streams with one-time MACs (Wegman-Carter) or migrate to ChaCha20-Poly1305 / AES-GCM.',
        standard: 'RFC 8439',
      },
      {
        control: 'Safe Hex/Base64 Serialization',
        detail:
          'Always encode raw XOR byte streams as hex or Base64 to avoid null-byte truncation.',
        standard: 'Safe Transport Encoding',
      },
    ],
    idps: {
      overview:
        'Because properly implemented random Vernam ciphertext looks statistically indistinguishable from noise, IDPS focuses on detecting key-reuse errors, protecting key stores, and flagging unauthenticated binary anomalies.',
      detection: [
        'KMS/SIEM rules alert immediately if any Vernam key ID or byte range is read or applied twice.',
        'FIM and EDR monitors alert on unauthorized file copies or memory dumps of stored pad/key files.',
        'IDS flags unexpected unframed raw-binary egress streams outside approved TLS 1.3 channels.',
      ],
      prevention: [
        'Hardware vaults (HSMs) block key export and enforce forward-only single-use counters.',
        'MAC verification at the gateway drops tampered ciphertext packets prior to decryption.',
        'Strict egress firewall policies restrict custom raw-stream protocols.',
      ],
      alertPattern:
        'KMS/SIEM Rule: key_stream_id reused OR offset_end <= last_consumed_offset -> CRITICAL alert & revoke key material.',
    },
    usageSummary: {
      usage: [
        'Bitwise XOR stream cipher requiring a non-repeating key ≥ message length.',
        'Direct electronic predecessor to the modern One-Time Pad.',
      ],
      applications: [
        'Historic AT&T teleprinter security and high-classification links.',
        'Conceptual blueprint for modern stream ciphers and QKD-backed encryption.',
      ],
      limitations: [
        'Impractical 1:1 key shipping for everyday internet/cloud scale.',
        'Zero built-in tamper detection unless paired with a separate MAC.',
      ],
    },
    modernStatus: {
      statusLabel: 'Yes — Blueprint of Stream Ciphers',
      statusTone: 'active',
      verdict:
        'Raw 1:1 Vernam pads are rare outside ultra-sensitive/QKD niches, BUT its exact bitwise XOR-with-keystream model is actively used inside ChaCha20, AES-CTR, and AES-GCM powering HTTPS worldwide.',
      descendants: [
        {
          name: 'ChaCha20-Poly1305 & AES-CTR/GCM',
          relation:
            'Replace massive shipped keys with a 256-bit key + unique nonce generating an unguessable stream XORed with plaintext.',
        },
        {
          name: 'Quantum Key Distribution (QKD) + Vernam',
          relation:
            'Distributes truly random optical keys over fiber/satellite links combined directly via Vernam XOR.',
        },
        {
          name: 'Blinding & Secret Sharing',
          relation:
            'Hardware masking and threshold schemes XOR secrets with fresh random pads.',
        },
      ],
    },
    safety: {
      verdict: 'Safe ONLY With True Random, Unreused Keys',
      tone: 'conditional',
      summary:
        'True non-repeating random Vernam encryption is mathematically unbreakable—even against quantum computers. Any shortcut (reused keys, short keys, or weak PRNGs) turns it completely unsafe.',
      safeFor: [
        'Teaching bitwise XOR streams and key-reuse pitfalls.',
        'Specialized air-gapped or QKD-backed ultra-sensitive links.',
        'Modern AEAD stream modes (ChaCha20-Poly1305, AES-GCM).',
      ],
      unsafeFor: [
        'Scalable web/mobile apps requiring manual 1:1 key delivery.',
        'Any system lacking CSPRNG/TRNG entropy or single-use tracking.',
        'Unauthenticated messages vulnerable to bit-flipping.',
      ],
    },
  },

  des: {
    riskRating: 'Critical Risk (Deprecated)',
    riskTone: 'critical',
    risksIntro:
      'Although DES pioneered modern Feistel block-cipher engineering, its 56-bit effective key and 64-bit block size are completely broken against modern hardware—it is formally retired by NIST, PCI-DSS, and TLS 1.3.',
    risks: [
      {
        title: '56-Bit Exhaustive Brute-Force Break',
        severity: 'Critical',
        detail:
          'Modern GPU clusters and FPGAs search the 2⁵⁶ keyspace rapidly, making single DES trivial for motivated attackers.',
      },
      {
        title: 'Sweet32 64-Bit Block Collisions',
        severity: 'Critical',
        detail:
          'Encrypting ~32 GB under the same key exposes birthday-bound block collisions revealing plaintext structure.',
      },
      {
        title: 'Weak Keys & ECB Pattern Leakage',
        severity: 'High',
        detail:
          'All-zero/all-one symmetric keys cause self-inverse subkeys, and ECB mode leaves identical plaintext blocks visible.',
      },
      {
        title: 'Regulatory Non-Compliance',
        severity: 'High',
        detail:
          'Using DES or even 3DES in payment, healthcare, or federal systems triggers audit failures (NIST SP 800-131A, PCI-DSS).',
      },
    ],
    riskManagement: [
      {
        control: 'Decommission DES & 3DES Immediately',
        detail:
          'Inventory all legacy databases, VPNs, and APIs using DES/3DES and migrate to AES-256-GCM or ChaCha20-Poly1305.',
        standard: 'NIST SP 800-131A Rev. 2',
      },
      {
        control: 'Disable Legacy Cipher Suites',
        detail:
          'Remove DES/3DES/CBC-only suites from TLS, SSH, and IPSec configurations to eliminate downgrade attacks.',
        standard: 'TLS 1.3 / RFC 8446',
      },
      {
        control: 'Use Authenticated Modes Only',
        detail:
          'Never deploy raw ECB or unauthenticated CBC; require AEAD (GCM / Poly1305) with unique IVs/nonces.',
        standard: 'OWASP Crypto Cheat Sheet',
      },
      {
        control: 'Automated Crypto-Agility Audits',
        detail:
          'Run continuous repository and TLS scanners to catch hardcoded DES/TripleDES imports before release.',
        standard: 'CWE-327 / PCI-DSS 4.0',
      },
    ],
    idps: {
      overview:
        'Modern IDPS and TLS inspection gateways actively detect and block deprecated DES/3DES cipher suites to prevent Sweet32 and protocol-downgrade attacks.',
      detection: [
        'Network IDS (Suricata/Zeek) parses TLS ClientHello/ServerHello handshakes and alerts immediately on DES/3DES cipher suite negotiation.',
        'SIEM compliance dashboards track legacy Kerberos, SSH, or SNMP endpoints still issuing DES tickets.',
        'SAST/SCA scanners alert on deprecated library calls (e.g., DES.new, Cipher.getInstance("DES")).',
      ],
      prevention: [
        'IPS / reverse proxies reject TLS handshakes attempting DES/3DES fallback and enforce TLS 1.2/1.3 AEAD only.',
        'Firewall & WAF policies block unauthenticated legacy traffic from entering regulated network segments.',
        'Automated deployment gates block builds containing deprecated 56-bit block ciphers.',
      ],
      alertPattern:
        'Zeek/Suricata Rule: tls.cipher matches /DES|3DES/ -> ALERT "Deprecated 64-bit Block Cipher (Sweet32 Risk)" & reset handshake.',
    },
    usageSummary: {
      usage: [
        '16-round Feistel block cipher transforming 64-bit blocks with 56 effective key bits.',
        'Official U.S. encryption standard from 1977 until AES superseded it in 2001.',
      ],
      applications: [
        'Historical banking ATMs, legacy payment terminals, and early enterprise VPNs.',
        'Essential academic case study for Feistel networks, S-boxes, and key-schedule design.',
      ],
      limitations: [
        '56-bit key is vulnerable to practical brute-force hardware attacks.',
        '64-bit block limit causes birthday collisions (Sweet32) and fails modern compliance.',
      ],
    },
    modernStatus: {
      statusLabel: 'No — Deprecated (Replaced by AES)',
      statusTone: 'none',
      verdict:
        'Single DES is completely retired and banned from modern security protocols (and 3DES is phasing out). However, its Feistel network design and S-box confusion/diffusion principles heavily influenced modern symmetric ciphers like Blowfish, Twofish, and Camellia.',
      descendants: [
        {
          name: 'Triple DES (3DES / TDEA)',
          relation:
            'Transitional legacy wrapper applying DES three times (EDE); now deprecated in favor of AES.',
        },
        {
          name: 'Blowfish, Twofish & Camellia',
          relation:
            'Adopted DES’s Feistel architecture while scaling up to 128–256-bit keys and safer block sizes.',
        },
        {
          name: 'AES-256-GCM (FIPS 197)',
          relation:
            'Direct NIST successor replacing DES across banking, government, cloud, and TLS 1.3.',
        },
      ],
    },
    safety: {
      verdict: 'Unsafe — Retired & Brute-Forceable',
      tone: 'unsafe',
      summary:
        'DES is no longer safe for protecting any real data today. Its Feistel structure remains a classic engineering achievement to study, but all production systems must use AES-256-GCM or ChaCha20-Poly1305.',
      safeFor: [
        'Studying Feistel networks, subkey schedules, and S-box avalanche behavior.',
        'Historical banking/cryptography coursework.',
        'Academic round-by-round debugging and reverse-engineering labs.',
      ],
      unsafeFor: [
        'Banking, healthcare, government, or commercial production traffic.',
        'TLS, VPNs, password storage, or encrypted file archives.',
        'Any system subject to PCI-DSS, HIPAA, SOC 2, or ISO 27001 audits.',
      ],
    },
  },

  'rsa-signature': {
    riskRating: 'Low Risk (≥2048-bit PSS) / High (If Textbook)',
    riskTone: 'conditional',
    risksIntro:
      'Properly padded RSA Digital Signatures (RSA-PSS with SHA-256 and 2048–3072-bit keys) remain secure today against classical attackers—but unpadded textbook math, small primes, weak hashes (MD5/SHA-1), and future quantum computers pose real risks.',
    risks: [
      {
        title: 'Private Key Compromise (Impersonation)',
        severity: 'Critical',
        detail:
          'Anyone stealing private exponent d can forge indistinguishable signatures on arbitrary documents, software updates, or TLS certificates.',
      },
      {
        title: 'Unpadded Textbook Forgery',
        severity: 'High',
        detail:
          'Raw RSA math without randomized PSS padding allows attackers to multiply signatures into new forged signatures.',
      },
      {
        title: 'Weak Hash Collisions (MD5 / SHA-1)',
        severity: 'High',
        detail:
          'Signing deprecated MD5 or SHA-1 digests lets attackers swap a benign file for malware bearing the identical hash.',
      },
      {
        title: 'Quantum Harvest Threat (Shor’s Algorithm)',
        severity: 'Medium',
        detail:
          'Large fault-tolerant quantum computers will eventually factor RSA moduli—requiring long-term post-quantum agility.',
      },
    ],
    riskManagement: [
      {
        control: 'Use ≥2048/3072-Bit Keys + RSASSA-PSS',
        detail:
          'Enforce minimum 2048-bit (preferably 3072-bit) moduli with randomized PSS padding and SHA-256/SHA-384/SHA-3.',
        standard: 'NIST SP 800-186 / FIPS 186-5',
      },
      {
        control: 'Store Private Keys in HSM / KMS',
        detail:
          'Never store raw signing keys in Git repos or plaintext files; restrict signing operations inside hardware modules with strict RBAC.',
        standard: 'FIPS 140-3 / ISO 27001',
      },
      {
        control: 'Automated Certificate Rotation & Revocation',
        detail:
          'Maintain short-lived certificates, CRL/OCSP stapling, and rapid key-rotation runbooks in case of suspected compromise.',
        standard: 'PKI Lifecycle Governance',
      },
      {
        control: 'Post-Quantum Crypto-Agility Plan',
        detail:
          'Design protocols so RSA can transition smoothly to NIST FIPS 204 (ML-DSA / Dilithium) hybrid signatures.',
        standard: 'NIST PQC Roadmap',
      },
    ],
    idps: {
      overview:
        'IDPS systems verify certificate chains, reject invalid/expired/tampered signatures, and detect suspicious signing-key access or forgery attempts across APIs and TLS traffic.',
      detection: [
        'TLS/PKI monitoring alerts on expired, self-signed, mismatched-CN, or SHA-1/MD5-signed certificates in network traffic.',
        'API gateways & SIEM log bursts of HTTP 401/403 JWT RS256 signature verification failures (possible forgery or token tampering).',
        'HSM/KMS audit logs flag off-hours signing spikes or unauthorized attempts to export private key material.',
      ],
      prevention: [
        'IPS and reverse proxies immediately terminate connections presenting invalid or revoked digital signatures.',
        'Code-signing gates and OS bootloaders refuse to execute unsigned or tampered binaries/firmware.',
        'Secret-scanning CI/CD hooks block commits containing PEM private keys ("BEGIN RSA PRIVATE KEY").',
      ],
      alertPattern:
        'Gateway/IDS Rule: JWT/X.509 RSA verify FAILED OR hash_alg IN (MD5, SHA1) -> DROP request & trigger SIEM tampering alert.',
    },
    usageSummary: {
      usage: [
        'Asymmetric signature scheme: sign digest with private key d, verify with public key (e, n).',
        'Provides authenticity, integrity, and non-repudiation without sharing secrets.',
      ],
      applications: [
        'HTTPS/TLS X.509 certificates, OS/software code signing, SSH auth, and JWT (RS256) tokens.',
        'Legally binding e-signatures, email S/MIME, and firmware Secure Boot.',
      ],
      limitations: [
        'Small textbook primes and unpadded formulas are strictly educational—not secure.',
        'Larger signatures and slower signing than Ed25519; long-term quantum vulnerability.',
      ],
    },
    modernStatus: {
      statusLabel: 'Yes — Active Global Standard',
      statusTone: 'active',
      verdict:
        'RSA Digital Signatures (at 2048–4096 bits with SHA-256+ and PSS/PKCS#1 v1.5 padding) ARE actively used worldwide today across HTTPS, code signing, JWTs, and enterprise PKI—while modern systems increasingly also pair or transition toward Ed25519 and post-quantum ML-DSA.',
      descendants: [
        {
          name: 'RSASSA-PSS (FIPS 186-5 / TLS 1.3)',
          relation:
            'Randomized, provably secure padding wrapper replacing textbook RSA in modern web and enterprise standards.',
        },
        {
          name: 'ECDSA / Ed25519',
          relation:
            'Elliptic-curve successors delivering equivalent security with much smaller, faster signatures.',
        },
        {
          name: 'ML-DSA / Dilithium (FIPS 204)',
          relation:
            'NIST post-quantum lattice signature standard designed to replace RSA against future quantum computers.',
        },
      ],
    },
    safety: {
      verdict: 'Safe When Properly Padded (≥2048-bit + SHA-256)',
      tone: 'conditional',
      summary:
        'Production RSA-PSS (2048–3072+ bit with SHA-256/SHA-3) is safe and trusted globally today. However, the tiny educational primes (e.g., p=61, q=53) and FNV-1a hash shown in this interactive lab are strictly for learning math—never for real signing.',
      safeFor: [
        'Learning asymmetric keys, modular exponentiation, and tamper detection.',
        'Production TLS, code signing, and APIs when using 2048+ bit RSA-PSS + SHA-256.',
        'Teaching why public verification differs from private signing.',
      ],
      unsafeFor: [
        'Using small classroom primes (n < 2048 bits) in real apps.',
        'Unpadded textbook RSA or deprecated MD5/SHA-1 digests.',
        'Committing raw private keys to client code or public repositories.',
      ],
    },
  },
};
