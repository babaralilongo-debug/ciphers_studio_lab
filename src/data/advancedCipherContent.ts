import type { CipherMetadata } from '../types/cipher';
import type { GenericCipherConfig } from './cipherContent';

export const NEW_CIPHERS_METADATA: CipherMetadata[] = [
  {
    id: 'playfair',
    name: 'Playfair Cipher',
    shortName: 'Playfair',
    category: '5×5 Digraph Substitution',
    keySummary: 'Keyword 5×5 Grid (I/J Merged)',
    securityBadge: 'Low (Modern) · Digraph Resistance',
    description:
      'Encrypts pairs of letters (digraphs) using a keyword-generated 5×5 grid with row, column, and rectangle rules.',
    accentColor: 'cyan',
  },
  {
    id: 'vernam',
    name: 'Vernam Cipher',
    shortName: 'Vernam',
    category: 'Bitwise One-Time Stream',
    keySummary: 'Non-Repeating Key ≥ Message (8-bit ⊕)',
    securityBadge: 'Unbreakable (If Truly Random & Unreused)',
    description:
      'XORs every message byte with an equal-length, non-repeating random keystream byte, outputting safe hexadecimal bytes.',
    accentColor: 'orange',
  },
  {
    id: 'des',
    name: 'DES (Data Encryption Standard)',
    shortName: 'DES (64-bit)',
    category: '16-Round Feistel Block Cipher',
    keySummary: '64-bit Key (56 effective · 8 chars / 16 hex)',
    securityBadge: 'Broken / Deprecated (56-bit Brute Force)',
    description:
      'Authentic FIPS 46-3 block cipher featuring IP, 16 Feistel rounds, 8 standard S-boxes, PKCS#7 padding, and hex output.',
    accentColor: 'fuchsia',
  },
  {
    id: 'rsa-signature',
    name: 'RSA Digital Signatures',
    shortName: 'RSA Signatures',
    category: 'Asymmetric Public-Key Signing',
    keySummary: 'Key Pair (e, n) Public · (d, n) Private',
    securityBadge: 'High (At ≥2048-bit + PSS Padding)',
    description:
      'Hashes a message, signs the digest with private key (d, n), and verifies authenticity & tampering using public key (e, n).',
    accentColor: 'slate',
  },
];

export const ADVANCED_CIPHER_CONFIGS: Record<
  'playfair' | 'vernam' | 'des' | 'rsa-signature',
  GenericCipherConfig
> = {
  // ==========================================================================
  // 1. PLAYFAIR CIPHER
  // ==========================================================================
  playfair: {
    id: 'playfair',
    name: 'Playfair Cipher',
    tagline: '5×5 Digraph Substitution · Row, Column & Rectangle Rules',
    heroTitleStart: 'Explore',
    heroTitleHighlight: 'Playfair Cipher',
    heroTitleEnd: '5×5 Grid Encryption',
    heroDescription:
      'Build a keyword-ordered 5×5 Playfair square (with I/J merged), pair plaintext letters automatically, and watch every row, column, and rectangle rule animated step by step.',
    presets: [
      {
        id: 'pf-monarchy',
        label: 'Classic Textbook (MONARCHY)',
        subtitle: 'Key MONARCHY · INSTRUMENTS',
        text: 'INSTRUMENTS',
        key1: 'MONARCHY',
      },
      {
        id: 'pf-balloon',
        label: 'Double-Letter Split (BALLOON)',
        subtitle: 'Key PLAYFAIR · BALLOON',
        text: 'BALLOON',
        key1: 'PLAYFAIR',
      },
      {
        id: 'pf-attack',
        label: 'Field Message (SECURITY)',
        subtitle: 'Key SECURITY · MEET AT NOON',
        text: 'MEET AT NOON',
        key1: 'SECURITY',
      },
    ],
    pythonFileName: 'playfair_cipher.py',
    pythonSubtitle: 'Builds a 5×5 key matrix (I/J combined) and transforms digraph pairs.',
    pythonCode: `def build_matrix(keyword: str) -> list[list[str]]:
    clean = "".join(c for c in keyword.upper() if c.isalpha()).replace("J", "I")
    seen, flat = set(), []
    for ch in clean + "ABCDEFGHIKLMNOPQRSTUVWXYZ":
        if ch not in seen:
            seen.add(ch)
            flat.append(ch)
    return [flat[i:i + 5] for i in range(0, 25, 5)]

def find_pos(matrix: list[list[str]], ch: str) -> tuple[int, int]:
    for r in range(5):
        for c in range(5):
            if matrix[r][c] == ch:
                return r, c
    raise ValueError(ch)

def prepare_text(text: str) -> str:
    letters = "".join(c for c in text.upper() if c.isalpha()).replace("J", "I")
    pairs, i = [], 0
    while i < len(letters):
        a = letters[i]
        b = letters[i + 1] if i + 1 < len(letters) else ""
        if not b or a == b:
            pairs.append(a + "X")
            i += 1
        else:
            pairs.append(a + b)
            i += 2
    return "".join(pairs)

def playfair(text: str, keyword: str, mode: str = "encrypt") -> str:
    matrix = build_matrix(keyword)
    data = prepare_text(text) if mode == "encrypt" else text.upper().replace("J", "I")
    shift = 1 if mode == "encrypt" else -1
    out = []
    for i in range(0, len(data), 2):
        r1, c1 = find_pos(matrix, data[i])
        r2, c2 = find_pos(matrix, data[i + 1])
        if r1 == r2:
            out.append(matrix[r1][(c1 + shift) % 5] + matrix[r2][(c2 + shift) % 5])
        elif c1 == c2:
            out.append(matrix[(r1 + shift) % 5][c1] + matrix[(r2 + shift) % 5][c2])
        else:
            out.append(matrix[r1][c2] + matrix[r2][c1])
    return "".join(out)`,
    pythonTabs: [
      { id: 'all', label: 'Full Script', range: null, explanation: 'Complete 5×5 Playfair matrix builder, digraph preparer, and encrypt/decrypt engine.' },
      { id: 'grid', label: 'build_matrix()', range: [1, 8], explanation: 'Deduplicates keyword letters, merges J into I, and fills the 5×5 grid.' },
      { id: 'prep', label: 'prepare_text()', range: [17, 29], explanation: 'Splits double letters with X and pads odd-length plaintext with X.' },
      { id: 'run', label: 'playfair()', range: [31, 44], explanation: 'Applies Same Row (+1/-1), Same Column (+1/-1), or Rectangle swap rules.' },
    ],
    pythonFooterNote:
      'Matches the interactive 5×5 Playfair grid visualizer identically (I/J merged, X filler).',
    guideSteps: [
      {
        kicker: 'Step 01 · Key Square',
        title: 'Build the 5×5 Matrix',
        body: 'Remove duplicate letters from the keyword, merge J into I, and fill the remaining squares alphabetically with the rest of the 25-letter alphabet.',
      },
      {
        kicker: 'Step 02 · Digraph Prep',
        title: 'Split Into Letter Pairs',
        body: 'Group plaintext into 2-letter pairs. If two identical letters land in the same pair (like LL in BALLOON), insert X between them; pad an odd final letter with X.',
      },
      {
        kicker: 'Step 03 · Transform',
        title: 'Apply Row, Column, or Rectangle',
        body: 'Same row shifts right (+1 mod 5), same column shifts down (+1 mod 5), and forming a rectangle swaps column corners.',
        highlight: true,
      },
      {
        kicker: 'Step 04 · Decrypt',
        title: 'Reverse the Shift Rules',
        body: 'Decryption uses the exact same 5×5 grid—shifting left (−1) for rows, up (−1) for columns, while rectangle swaps remain self-inverse.',
      },
    ],
    theory: {
      usesIntro:
        'Invented by Charles Wheatstone in 1854 and promoted by Lord Playfair, this was the first practical digraph substitution cipher adopted widely by military forces.',
      usesGroups: [
        {
          title: '1. Historical Military Field Use',
          items: [
            {
              heading: 'Boer War & WWI / WWII.',
              text: 'Used by British and Australian forces for tactical communications because it required only a memorized keyword and paper grid.',
            },
            {
              heading: 'Speed Under Stress.',
              text: 'Faster and less error-prone than complex polyalphabetic tabula recta lookups for radio operators.',
            },
          ],
        },
        {
          title: '2. Cryptographic Education',
          items: [
            {
              heading: 'Beyond Monoalphabetic Substitution.',
              text: 'Demonstrates how encrypting 2-letter blocks expands the effective symbol space from 26 letters to 600 possible digraphs.',
            },
            {
              heading: 'CTF & Puzzle Design.',
              text: 'Staple challenge in classical cryptanalysis tracks teaching digraph frequency tables and simulated annealing.',
            },
          ],
        },
        {
          title: '3. Stepping Stone to Block Ciphers',
          items: [
            {
              heading: 'Early Multi-Symbol Confusion.',
              text: 'Conceptually bridged single-letter substitution (Caesar) toward modern multi-byte block ciphers.',
            },
          ],
        },
      ],
      limitationsIntro:
        'While stronger than simple monoalphabetic substitution, Playfair leaks digraph frequencies and structural symmetry.',
      weaknesses: [
        {
          title: 'Symmetric Digraph Reversals',
          desc: 'Because AB and BA swap cleanly in rectangle mode, spotting common reversed pairs (like ER/RE) exposes key grid relationships quickly.',
        },
        {
          title: 'No Double Letters Allowed',
          desc: 'Ciphertext can never contain identical adjacent letters within a pair (like LL or EE), immediately fingerprinting Playfair.',
        },
      ],
      drawbacks: [
        {
          title: 'I/J Ambiguity & X Fillers',
          desc: 'Merging I/J and inserting X fillers forces humans to infer original spelling during decryption.',
        },
        {
          title: 'Tiny Grid Permutation Space vs Computers',
          desc: 'Modern hill climbing solves even short 80–120 letter Playfair ciphertexts in seconds.',
        },
      ],
      attacksIntro:
        'Modern solvers exploit digraph frequency statistics and the symmetry of the 5×5 square to reconstruct the keyword grid automatically.',
      attacks: [
        {
          method: 'Digraph Frequency Analysis',
          category: 'statistical',
          howItWorks:
            'Counts the 2-letter pairs in ciphertext and matches the top occurrences against English pairs (TH, HE, IN, ER, AN).',
          mitigation:
            'Use a modern polygraphic block cipher (AES) over 128-bit blocks instead of 2-letter alphabets.',
        },
        {
          method: 'Known-Plaintext (Crib) Mapping',
          category: 'statistical',
          howItWorks:
            'Aligning guessed words immediately pins rows, columns, and rectangle corners inside the 5×5 grid.',
          mitigation:
            'Eliminate predictable templates and never reuse a Playfair key in real systems.',
        },
        {
          method: 'Simulated Annealing / Hill Climbing',
          category: 'search',
          howItWorks:
            'Randomly swaps letters in a candidate 5×5 grid thousands of times per second, maximizing English quadgram scores.',
          mitigation:
            'Only use Playfair for education; deploy AES-256-GCM or ChaCha20-Poly1305 for real data.',
        },
      ],
      algorithmsIntro:
        'Playfair inspired larger multi-grid classical systems before modern symmetric block ciphers replaced them.',
      algorithms: [
        {
          name: 'Classic Playfair (5×5)',
          tier: 'manual',
          usage: 'Single 5×5 keyword square encrypting digraphs via row/column/rectangle rules.',
          securityLevel: 'Low (Modern) — broken rapidly by simulated annealing.',
          securityTone: 'low',
        },
        {
          name: 'Two-Square & Four-Square Ciphers',
          tier: 'hybrid',
          usage: 'Expands Playfair to 2 or 4 independent 5×5 grids to increase keyspace and remove self-inverse symmetry.',
          securityLevel: 'Low to Moderate (Manual) — still vulnerable to computer solvers.',
          securityTone: 'moderate',
        },
        {
          name: 'AES-256-GCM',
          tier: 'modern',
          usage: 'Transforms 128-bit blocks across 14 rounds with non-linear S-boxes, diffusion matrices, and AEAD integrity.',
          securityLevel: 'Very High — industry standard for confidential communications.',
          securityTone: 'very-high',
        },
      ],
      securitySummary: {
        manual:
          'Moderate resistance against casual manual inspection compared to Caesar, since single-letter frequency counting is flattened across digraph pairs.',
        modern:
          'Broken / obsolete for sensitive data. Automated hill-climbing and simulated annealing tools recover both the 5×5 grid and plaintext in seconds.',
      },
    },
    challenges: [
      {
        id: 'pf-ch-1',
        title: 'Encrypt Classic Textbook Vector',
        mode: 'encrypt',
        prompt: 'Encrypt "INSTRUMENTS" using keyword "MONARCHY" (odd length padded with X).',
        inputText: 'INSTRUMENTS',
        key1: 'MONARCHY',
        hint: 'Pairs: IN ST RU ME NT SX. First pair IN forms a rectangle -> GA; last pair SX -> XA.',
      },
      {
        id: 'pf-ch-2',
        title: 'Decrypt Playfair Message',
        mode: 'decrypt',
        prompt: 'Decrypt "GATLMZCLRQXA" using keyword "MONARCHY".',
        inputText: 'GATLMZCLRQXA',
        key1: 'MONARCHY',
        hint: 'Reverse the row (left), column (up), and rectangle rules on the exact MONARCHY grid.',
      },
      {
        id: 'pf-ch-3',
        title: 'Handle Double Letters',
        mode: 'encrypt',
        prompt: 'Encrypt "BALLOON" using keyword "PLAYFAIR" (split LL and pad with X).',
        inputText: 'BALLOON',
        key1: 'PLAYFAIR',
        hint: 'Split double letters with X: BA LX LO ON -> trace each pair on the PLAYFAIR 5×5 grid.',
      },
    ],
  },

  // ==========================================================================
  // 2. VERNAM CIPHER
  // ==========================================================================
  vernam: {
    id: 'vernam',
    name: 'Vernam Cipher',
    tagline: 'Bitwise Exclusive-OR Stream Cipher · Non-Repeating Key ≥ Message',
    heroTitleStart: 'Explore',
    heroTitleHighlight: 'Vernam Cipher',
    heroTitleEnd: 'Bitwise Stream XOR',
    heroDescription:
      'Encrypt each ASCII byte using a unique, non-repeating key character of at least the same length via bitwise XOR (⊕), inspecting exact 8-bit binary alignment and safe hex output.',
    presets: [
      {
        id: 'vn-classic',
        label: 'Vernam Greeting',
        subtitle: 'HELLO VERNAM · 12-char key',
        text: 'HELLO VERNAM',
        key1: 'XMCKLQWER987',
      },
      {
        id: 'vn-short',
        label: 'Quick Binary Trace',
        subtitle: 'KEYPAD · 6-char key',
        text: 'KEYPAD',
        key1: 'Q7M2Z9',
      },
      {
        id: 'vn-secure',
        label: 'Zero Reuse Rule',
        subtitle: 'ONE TIME · 8-char key',
        text: 'ONE TIME',
        key1: 'R9T4B6K1',
      },
    ],
    pythonFileName: 'vernam_cipher.py',
    pythonSubtitle: 'Strict equal/longer-key bitwise XOR Vernam stream cipher with hex output.',
    pythonCode: `import secrets, string

def generate_vernam_key(length: int) -> str:
    alphabet = string.ascii_uppercase + string.digits
    return "".join(secrets.choice(alphabet) for _ in range(length))

def vernam_encrypt(plaintext: str, key: str) -> str:
    if len(key) < len(plaintext):
        raise ValueError("Vernam key must be at least as long as plaintext")
    out = []
    for p_ch, k_ch in zip(plaintext, key):
        out.append(f"{(ord(p_ch) ^ ord(k_ch)) & 0xFF:02X}")
    return " ".join(out)

def vernam_decrypt(hex_cipher: str, key: str) -> str:
    bytes_in = [int(tok, 16) for tok in hex_cipher.strip().split()]
    if len(key) < len(bytes_in):
        raise ValueError("Vernam key must be at least as long as ciphertext")
    return "".join(chr((b ^ ord(k)) & 0xFF) for b, k in zip(bytes_in, key))`,
    pythonTabs: [
      { id: 'all', label: 'Full Script', range: null, explanation: 'Strict equal/longer-key Vernam bitwise XOR stream cipher with hex serialization.' },
      { id: 'gen', label: 'generate_key()', range: [3, 5], explanation: 'Generates cryptographically random key characters using Python secrets.' },
      { id: 'enc', label: 'vernam_encrypt()', range: [7, 13], explanation: 'Enforces len(key) >= len(plaintext) and outputs space-separated uppercase hex.' },
      { id: 'dec', label: 'vernam_decrypt()', range: [15, 19], explanation: 'XORs each hex byte back with the identical Vernam keystream.' },
    ],
    pythonFooterNote:
      'Matches the interactive Vernam XOR workbench output byte-for-byte in uppercase hexadecimal.',
    guideSteps: [
      {
        kicker: 'Step 01 · Equal-Length Key',
        title: 'Prepare a Unique Stream Key',
        body: 'Unlike repeating-key XOR, a true Vernam cipher enforces len(key) >= len(message) so no key byte is ever recycled within the same message.',
      },
      {
        kicker: 'Step 02 · Binary Conversion',
        title: 'Expand Bytes Into 8-Bit Binary',
        body: 'Each message character and its paired key character are converted into exact 8-bit ASCII binary patterns.',
      },
      {
        kicker: 'Step 03 · Bitwise XOR',
        title: 'Mix Every Bit With ⊕',
        body: 'Identical bits produce 0 and differing bits produce 1. Output is formatted as uppercase hexadecimal pairs to preserve non-printable bytes cleanly.',
        highlight: true,
      },
      {
        kicker: 'Step 04 · Self-Inverse Decrypt',
        title: 'XOR Again With the Same Key',
        body: 'Applying XOR a second time with the identical keystream restores every original byte: (P ⊕ K) ⊕ K = P.',
      },
    ],
    theory: {
      usesIntro:
        'Patented by Gilbert Vernam in 1919 for AT&T teletypewriter circuits (5-bit Baudot paper tape), the Vernam cipher established the foundation of bitwise stream encryption and led directly to the One-Time Pad.',
      usesGroups: [
        {
          title: '1. Historic Teleprinter Security',
          items: [
            {
              heading: 'AT&T Paper-Tape Vernam Machine.',
              text: 'Automated XOR combination directly on punched Baudot teleprinter tapes—one of the earliest electronic ciphers.',
            },
            {
              heading: 'Evolution Into One-Time Pad.',
              text: 'When Joseph Mauborgne insisted the key tape be truly random and never reused, Vernam’s cipher achieved Shannon’s perfect secrecy.',
            },
          ],
        },
        {
          title: '2. Modern Stream Cipher Design',
          items: [
            {
              heading: 'XOR Keystream Blueprint.',
              text: 'Modern ciphers like ChaCha20 and AES-CTR still mimic Vernam encryption by XORing plaintext with a pseudo-random keystream.',
            },
          ],
        },
        {
          title: '3. High-Assurance & Education',
          items: [
            {
              heading: 'Binary Stream Fundamentals.',
              text: 'Teaches students exact bit-level operations, keystream uniqueness, and why key reuse causes catastrophic cryptanalytic leaks.',
            },
          ],
        },
      ],
      limitationsIntro:
        'Vernam’s mathematical perfection collapses instantly if the key tape loops, repeats, lacks true entropy, or is reused across two messages.',
      weaknesses: [
        {
          title: 'Two-Time Pad Reuse Failure',
          desc: 'XORing two ciphertexts encrypted with the same Vernam key exposes P1 ⊕ P2 directly, eliminating secrecy.',
        },
        {
          title: 'No Built-In Integrity (Bit-Flipping)',
          desc: 'Flipping a ciphertext bit flips the identical decrypted plaintext bit silently without a MAC.',
        },
      ],
      drawbacks: [
        {
          title: 'Impractical 1:1 Key Distribution',
          desc: 'Shipping truly random keys as large as every message does not scale for everyday web or mobile communication.',
        },
        {
          title: 'Non-Printable Output Handling',
          desc: 'Raw XOR bytes include control codes (0x00–0x1F) requiring Hex or Base64 encoding to survive storage and copy/paste.',
        },
      ],
      attacksIntro:
        'Attacking a properly keyed one-time Vernam cipher is mathematically impossible—attacks target human/system mistakes instead.',
      attacks: [
        {
          method: 'Key-Reuse (Crib-Dragging)',
          category: 'statistical',
          howItWorks:
            'XORs two ciphertexts encrypted with the same key (C1 ⊕ C2 = P1 ⊕ P2) and slides guessed English words across the difference.',
          mitigation:
            'Strictly prohibit key reuse; use unique nonces with modern AEAD ciphers.',
        },
        {
          method: 'Weak PRNG Prediction',
          category: 'search',
          howItWorks:
            'If keys come from predictable generators instead of TRNG/CSPRNG, attackers recreate the entire keystream.',
          mitigation:
            'Use OS CSPRNG (crypto.getRandomValues) or certified hardware TRNGs only.',
        },
        {
          method: 'Active Bit-Flipping Tamper',
          category: 'search',
          howItWorks:
            'Flips targeted bit positions in transit to alter numeric values or commands blindly.',
          mitigation:
            'Pair stream encryption with a MAC (Wegman-Carter, Poly1305, or GHASH).',
        },
      ],
      algorithmsIntro:
        'Vernam sits directly at the root of both theoretical perfect secrecy and practical high-speed stream encryption.',
      algorithms: [
        {
          name: 'Original Repeating-Tape Vernam (1919)',
          tier: 'manual',
          usage: 'Early looping punched-tape XOR telegraph cipher.',
          securityLevel: 'Low — broken once tape length repeats.',
          securityTone: 'low',
        },
        {
          name: 'True Non-Repeating Vernam / OTP',
          tier: 'hybrid',
          usage: 'Truly random, unreused 1:1 keystream XORed with plaintext.',
          securityLevel: 'Unbreakable (Information-Theoretic) if all rules hold.',
          securityTone: 'very-high',
        },
        {
          name: 'ChaCha20-Poly1305 & AES-CTR/GCM',
          tier: 'modern',
          usage: 'Generates an unguessable CSPRNG-like keystream from a 256-bit key + nonce, XORs with data, and authenticates.',
          securityLevel: 'Very High — standard TLS 1.3 internet encryption.',
          securityTone: 'very-high',
        },
      ],
      securitySummary: {
        manual:
          'Unbreakable even against unlimited manual or automated computing strictly when the key is truly random, ≥ plaintext length, secret, and used once.',
        modern:
          'In practice, repeating/predictable keys break rapidly; modern systems replace raw 1:1 Vernam pads with AES-GCM or ChaCha20-Poly1305.',
      },
    },
    challenges: [
      {
        id: 'vn-ch-1',
        title: 'Encrypt With Equal-Length Key',
        mode: 'encrypt',
        prompt: 'Encrypt "HI" using 2-char Vernam key "KZ" (space-separated uppercase hex).',
        inputText: 'HI',
        key1: 'KZ',
        hint: 'H(0x48)^K(0x4B)=03; I(0x49)^Z(0x5A)=13. Output: 03 13.',
      },
      {
        id: 'vn-ch-2',
        title: 'Decrypt Hex Stream',
        mode: 'decrypt',
        prompt: 'Decrypt "03 13" using Vernam key "KZ".',
        inputText: '03 13',
        key1: 'KZ',
        hint: 'XOR each hex byte back with ASCII codes of K (0x4B) and Z (0x5A).',
      },
      {
        id: 'vn-ch-3',
        title: 'Full Word Vernam XOR',
        mode: 'encrypt',
        prompt: 'Encrypt "CODE" using key "X7M2".',
        inputText: 'CODE',
        key1: 'X7M2',
        hint: 'Compute C^X, O^7, D^M, E^2 in hex and separate with single spaces.',
      },
    ],
  },

  // ==========================================================================
  // 3. DES — DATA ENCRYPTION STANDARD
  // ==========================================================================
  des: {
    id: 'des',
    name: 'DES (Data Encryption Standard)',
    tagline: 'Authentic FIPS 46-3 · 64-Bit Block Cipher · 16 Feistel Rounds',
    heroTitleStart: 'Explore',
    heroTitleHighlight: 'DES Block Cipher',
    heroTitleEnd: '16-Round Feistel Network',
    heroDescription:
      'Run genuine FIPS 46-3 DES encryption and decryption with an 8-byte (64-bit) key, inspect the initial/final permutations, and step through all 16 Feistel rounds with 8 standard S-boxes.',
    presets: [
      {
        id: 'des-nist',
        label: 'Classic Hex Key (133457799BBCDFF1)',
        subtitle: 'Hex key · CRYPTOGRAPHY LAB',
        text: 'CRYPTOGRAPHY LAB',
        key1: '133457799BBCDFF1',
      },
      {
        id: 'des-ascii',
        label: '8-Char ASCII Key (SECRETKY)',
        subtitle: 'ASCII key · HELLO DES!',
        text: 'HELLO DES!',
        key1: 'SECRETKY',
      },
      {
        id: 'des-short',
        label: 'Single Block Trace',
        subtitle: 'ASCII key · GROUP 04',
        text: 'GROUP 04',
        key1: 'KEY12345',
      },
    ],
    pythonFileName: 'des_overview.py',
    pythonSubtitle: 'Authentic FIPS 46-3 DES key schedule and 16-round Feistel structure.',
    pythonCode: `# Standard FIPS 46-3 DES round flow (64-bit block, 56 effective key bits)
def feistel_round(left32: list[int], right32: list[int], subkey48: list[int]):
    expanded48 = permute(right32, DES_E)         # Expand 32 -> 48 bits
    xored48 = [a ^ b for a, b in zip(expanded48, subkey48)]
    sbox32 = apply_8_sboxes(xored48)             # Non-linear 48 -> 32 bits
    f_out32 = permute(sbox32, DES_P)             # P-box diffusion
    next_right = [l ^ f for l, f in zip(left32, f_out32)]
    return right32, next_right

def des_encrypt_block(block64: list[int], subkeys16: list[list[int]]):
    state = permute(block64, DES_IP)             # Initial Permutation
    left, right = state[:32], state[32:]
    for round_idx in range(16):                  # 16 forward rounds
        left, right = feistel_round(left, right, subkeys16[round_idx])
    return permute(right + left, DES_IP_INV)     # Swap (R16||L16) + FP

def des_decrypt_block(block64: list[int], subkeys16: list[list[int]]):
    state = permute(block64, DES_IP)
    left, right = state[:32], state[32:]
    for round_idx in range(15, -1, -1):          # Reverse subkeys K16..K1
        left, right = feistel_round(left, right, subkeys16[round_idx])
    return permute(right + left, DES_IP_INV)`,
    pythonTabs: [
      { id: 'all', label: 'Full Overview', range: null, explanation: 'Core FIPS 46-3 DES 16-round Feistel network and symmetric encrypt/decrypt flow.' },
      { id: 'round', label: 'feistel_round()', range: [2, 8], explanation: 'Performs E-expansion, subkey XOR, 8 S-boxes, P-permutation, and Feistel swap.' },
      { id: 'enc', label: 'des_encrypt_block()', range: [10, 15], explanation: 'Applies IP, runs 16 forward rounds (K1..K16), swaps halves, and applies IP⁻¹.' },
      { id: 'dec', label: 'des_decrypt_block()', range: [17, 22], explanation: 'Runs the identical Feistel network using reversed subkeys (K16..K1).' },
    ],
    pythonFooterNote:
      'In this browser workbench, DES uses the complete official FIPS 46-3 IP, IP⁻¹, E, P, PC-1, PC-2, and S1–S8 tables with PKCS#7 padding.',
    guideSteps: [
      {
        kicker: 'Step 01 · Key Schedule',
        title: 'Generate 16 Round Subkeys',
        body: 'PC-1 drops 8 parity bits from the 64-bit key, leaving 56 effective bits split into two 28-bit halves rotated left and compressed via PC-2 into sixteen 48-bit round keys.',
      },
      {
        kicker: 'Step 02 · IP & Split',
        title: 'Initial Permutation (64-Bit)',
        body: 'Each 8-byte block (PKCS#7 padded) passes through the fixed Initial Permutation table (IP) and splits into 32-bit Left (L0) and Right (R0) halves.',
      },
      {
        kicker: 'Step 03 · 16 Feistel Rounds',
        title: 'Expand, XOR, S-Box & Diffuse',
        body: 'Every round computes F(R, K) using E-expansion (32→48), XOR with subkey Ki, 8 non-linear S-boxes (48→32), and P-box permutation—mixing L and R repeatedly.',
        highlight: true,
      },
      {
        kicker: 'Step 04 · Swap & Final Perm',
        title: 'Symmetric Decryption via K16..K1',
        body: 'After round 16, halves swap (R16 || L16) and pass through IP⁻¹. Decryption runs the exact same network with reversed subkeys.',
      },
    ],
    theory: {
      usesIntro:
        'Adopted as a U.S. Federal standard in 1977 (FIPS 46), DES powered global banking ATMs, early VPNs, and network authentication for over two decades before its 56-bit key became brute-forceable.',
      usesGroups: [
        {
          title: '1. Historic Banking & Enterprise Era',
          items: [
            {
              heading: 'Financial & ATM Networks.',
              text: 'Protected early PIN verification, SWIFT wire messages, and retail payment terminals worldwide.',
            },
            {
              heading: 'Legacy Unix & Kerberos.',
              text: 'Served as the backbone of early OS password hashing (crypt) and enterprise authentication tickets.',
            },
          ],
        },
        {
          title: '2. Blueprint for Modern Block Ciphers',
          items: [
            {
              heading: 'Feistel Network Architecture.',
              text: 'Proved that identical hardware circuits can both encrypt and decrypt simply by reversing the round subkey schedule.',
            },
          ],
        },
        {
          title: '3. Cryptography Education',
          items: [
            {
              heading: 'S-Box Avalanche Effect.',
              text: 'Ideal for illustrating how changing 1 bit of plaintext or key cascades across half of a 64-bit block within just a few rounds.',
            },
          ],
        },
      ],
      limitationsIntro:
        'DES’s fundamental flaw is not its Feistel structure—which proved remarkably resilient—but its 56-bit effective key length and tiny 64-bit block size.',
      weaknesses: [
        {
          title: '56-Bit Key Brute-Force Break',
          desc: 'In 1998–1999, EFF’s Deep Crack broke DES in under 24 hours; today cloud GPUs/FPGAs exhaust 2⁵⁶ keys rapidly.',
        },
        {
          title: '64-Bit Block Collision Risk (Sweet32)',
          desc: 'After encrypting ~32 GB under one key, birthday-bound block collisions leak plaintext patterns.',
        },
      ],
      drawbacks: [
        {
          title: 'Weak & Semi-Weak Keys',
          desc: 'Certain symmetric 64-bit keys (e.g., all zeros or all ones) produce identical subkeys, making encryption self-inverse.',
        },
        {
          title: 'Deprecated by NIST & PCI-DSS',
          desc: 'Both single DES (2005) and 3DES (2023+) are formally retired from modern compliance standards.',
        },
      ],
      attacksIntro:
        'Decades of cryptanalysis drove the transition from single DES to Triple DES and finally AES.',
      attacks: [
        {
          method: 'Exhaustive 56-Bit Key Search',
          category: 'search',
          howItWorks:
            'Tests candidate 56-bit keys in parallel hardware until output matches a known plaintext-ciphertext block.',
          mitigation:
            'Migrate immediately to AES-128 or AES-256 (128–256 bit keys).',
        },
        {
          method: 'Differential & Linear Cryptanalysis',
          category: 'statistical',
          howItWorks:
            'Exploits statistical correlations across S-boxes using up to 2⁴³–2⁴⁷ chosen or known plaintexts.',
          mitigation:
            'Use AES with wider blocks (128-bit) and mathematically stronger S-boxes.',
        },
        {
          method: 'Sweet32 Birthday Collision',
          category: 'statistical',
          howItWorks:
            'Captures large 64-bit block streams over a single key to detect repeating ciphertext blocks.',
          mitigation:
            'Enforce 128-bit block ciphers (AES-GCM) or stream ciphers (ChaCha20).',
        },
      ],
      algorithmsIntro:
        'DES launched the modern symmetric encryption timeline that culminated in AES and ChaCha20.',
      algorithms: [
        {
          name: 'Single DES (FIPS 46, 1977)',
          tier: 'manual',
          usage: '16-round Feistel cipher, 64-bit block, 56-bit effective key.',
          securityLevel: 'Broken / Deprecated — vulnerable to brute force.',
          securityTone: 'low',
        },
        {
          name: 'Triple DES (3DES / TDEA)',
          tier: 'hybrid',
          usage: 'Applies DES Encrypt-Decrypt-Encrypt (EDE) with 2 or 3 keys (112-bit max effective security).',
          securityLevel: 'Deprecated (Legacy Only) — slow & Sweet32 64-bit block limit.',
          securityTone: 'moderate',
        },
        {
          name: 'AES-256-GCM (NIST FIPS 197)',
          tier: 'modern',
          usage: '128-bit block SPN cipher with 10/12/14 rounds plus built-in authentication.',
          securityLevel: 'Very High — global successor to DES.',
          securityTone: 'very-high',
        },
      ],
      securitySummary: {
        manual:
          'Completely impenetrable to manual pencil-and-paper analysis due to 16 rounds of bit permutations and non-linear S-boxes.',
        modern:
          'Broken & retired for real security. Single DES’s 56-bit key falls to modern hardware; always use AES-256-GCM or ChaCha20-Poly1305.',
      },
    },
    challenges: [
      {
        id: 'des-ch-1',
        title: 'Encrypt With Classic Hex Key',
        mode: 'encrypt',
        prompt: 'Encrypt "HI" using 64-bit hex key "133457799BBCDFF1" (PKCS#7 padded).',
        inputText: 'HI',
        key1: '133457799BBCDFF1',
        hint: 'Bytes 48 49 are padded with six 0x06 bytes before IP and 16 Feistel rounds.',
      },
      {
        id: 'des-ch-2',
        title: 'Encrypt With ASCII Key',
        mode: 'encrypt',
        prompt: 'Encrypt "HI" using 8-character ASCII key "SECRETKY".',
        inputText: 'HI',
        key1: 'SECRETKY',
        hint: 'ASCII key converts to 8 bytes -> PC-1 drops parity bits -> 16 round subkeys.',
      },
      {
        id: 'des-ch-3',
        title: 'Decrypt DES Hex Block',
        mode: 'decrypt',
        prompt: 'Decrypt "1410DBF5DCDA0CE4" using 8-char ASCII key "SECRETKY".',
        inputText: '1410DBF5DCDA0CE4',
        key1: 'SECRETKY',
        hint: 'Run the exact 16 Feistel rounds with reversed subkeys K16..K1 and strip PKCS#7 padding.',
      },
    ],
  },

  // ==========================================================================
  // 4. RSA DIGITAL SIGNATURES
  // ==========================================================================
  'rsa-signature': {
    id: 'rsa-signature',
    name: 'RSA Digital Signatures',
    tagline: 'Asymmetric Public-Key Signing · Authenticity, Integrity & Non-Repudiation',
    heroTitleStart: 'Explore',
    heroTitleHighlight: 'RSA Digital Signatures',
    heroTitleEnd: 'Sign & Verify Flow',
    heroDescription:
      'Generate an educational RSA key pair from primes (p, q, e), hash any message deterministically, sign the digest with private key d, and verify authenticity—or catch tampering instantly—with public key (e, n).',
    presets: [
      {
        id: 'rsa-bank',
        label: 'Classic Textbook (p=61, q=53, e=17)',
        subtitle: 'n=3233, d=2753 · TRANSFER 500 USD',
        text: 'TRANSFER 500 USD',
        rsaP: 61,
        rsaQ: 53,
        rsaE: 17,
        signatureInput: '1278',
      },
      {
        id: 'rsa-cert',
        label: 'Certificate Check (p=101, q=113, e=7)',
        subtitle: 'n=11413 · APPROVE RELEASE v2.1',
        text: 'APPROVE RELEASE v2.1',
        rsaP: 101,
        rsaQ: 113,
        rsaE: 7,
      },
      {
        id: 'rsa-small',
        label: 'Small Hand-Trace (p=17, q=19, e=5)',
        subtitle: 'n=323, d=173 · OK',
        text: 'OK',
        rsaP: 17,
        rsaQ: 19,
        rsaE: 5,
      },
    ],
    pythonFileName: 'rsa_signature.py',
    pythonSubtitle: 'Educational RSA signing (s = h^d mod n) and verification (h\' = s^e mod n).',
    pythonCode: `def fnv1a_32(message: str) -> int:
    h = 0x811C9DC5
    for ch in message:
        h ^= ord(ch) & 0xFF
        h = (h * 0x01000193) & 0xFFFFFFFF
    return h

def rsa_keygen(p: int, q: int, e: int):
    n = p * q
    phi = (p - 1) * (q - 1)
    d = pow(e, -1, phi)            # Modular inverse of e mod phi(n)
    return (e, n), (d, n)

def rsa_sign(message: str, d: int, n: int) -> int:
    h = fnv1a_32(message) % n
    return pow(h, d, n)            # Signature S = h^d mod n

def rsa_verify(message: str, signature: int, e: int, n: int) -> bool:
    expected_h = fnv1a_32(message) % n
    recovered_h = pow(signature, e, n)
    return recovered_h == expected_h`,
    pythonTabs: [
      { id: 'all', label: 'Full Script', range: null, explanation: 'Educational RSA keygen, deterministic message hash, sign, and verify functions.' },
      { id: 'hash', label: 'fnv1a_32()', range: [1, 6], explanation: 'Computes deterministic 32-bit digest matching this interactive lab.' },
      { id: 'keygen', label: 'rsa_keygen()', range: [8, 12], explanation: 'Derives modulus n, totient φ(n), and private exponent d = e⁻¹ mod φ(n).' },
      { id: 'sign', label: 'sign & verify', range: [14, 21], explanation: 'Signs with private key d and verifies authenticity using public key (e, n).' },
    ],
    pythonFooterNote:
      'Production RSA signatures MUST use SHA-256/SHA-3 + RSA-PSS padding with 2048–4096-bit primes (never raw small textbook primes).',
    guideSteps: [
      {
        kicker: 'Step 01 · Key Generation',
        title: 'Compute Public (e, n) & Private (d, n)',
        body: 'Multiply distinct primes p and q to get modulus n. Choose e coprime to φ(n) = (p−1)(q−1), then compute private exponent d = e⁻¹ mod φ(n).',
      },
      {
        kicker: 'Step 02 · Message Digest',
        title: 'Hash Message Into Integer h',
        body: 'Rather than signing raw long messages directly, compute a compact digest H(m) reduced mod n. Editing even one character changes h completely.',
      },
      {
        kicker: 'Step 03 · Sign (Private Key)',
        title: 'Produce Signature S = hᵈ mod n',
        body: 'Only the holder of secret exponent d can raise h to power d mod n—providing authenticity and non-repudiation.',
        highlight: true,
      },
      {
        kicker: 'Step 04 · Verify (Public Key)',
        title: 'Check h′ = Sᵉ mod n == h',
        body: 'Anyone holding public key (e, n) computes Sᵉ mod n. Exact equality proves the message is untouched and genuinely signed; mismatch signals tampering.',
      },
    ],
    theory: {
      usesIntro:
        'Published by Rivest, Shamir, and Adleman in 1977, RSA Digital Signatures remain one of the core pillars of HTTPS/TLS certificates, code signing, software updates, and legal e-signatures worldwide.',
      usesGroups: [
        {
          title: '1. Web Trust & TLS/SSL Certificates',
          items: [
            {
              heading: 'Certificate Authorities (PKI).',
              text: 'Browsers verify RSA/ECDSA signatures on X.509 certificates to prove websites truly own their domain before sending passwords.',
            },
            {
              heading: 'Secure Software & OS Updates.',
              text: 'Operating systems, mobile app stores, and firmware bootloaders verify signed binaries so malware cannot masquerade as updates.',
            },
          ],
        },
        {
          title: '2. Documents, Email & APIs',
          items: [
            {
              heading: 'JWT (RS256) & SSH Keys.',
              text: 'Web APIs sign identity tokens with private keys and let microservices validate them using published public keys.',
            },
          ],
        },
        {
          title: '3. Three Core Guarantees',
          items: [
            {
              heading: 'Authenticity, Integrity & Non-Repudiation.',
              text: 'Unlike symmetric MACs, digital signatures prove *who* signed a message without ever sharing the secret signing key.',
            },
          ],
        },
      ],
      limitationsIntro:
        'Textbook RSA signatures without proper padding, large keys, and cryptographic hashes are vulnerable to forgery—and future quantum computers threaten integer factorization.',
      weaknesses: [
        {
          title: 'Textbook RSA Multiplicative Forgery',
          desc: 'Without PSS padding, multiplying two valid signatures creates a valid signature on the product message (no real randomness).',
        },
        {
          title: 'Small Prime Factorization',
          desc: 'Educational primes (like p=61, q=53) are factored in microseconds; production requires 2048–4096-bit primes.',
        },
      ],
      drawbacks: [
        {
          title: 'Slower & Larger Than ECDSA/Ed25519',
          desc: '2048-bit RSA signatures are 256 bytes and slower to sign than 64-byte Ed25519 signatures.',
        },
        {
          title: 'Quantum Threat (Shor’s Algorithm)',
          desc: 'Sufficiently large fault-tolerant quantum computers will factor RSA moduli efficiently, motivating post-quantum migration (ML-DSA / Dilithium).',
        },
      ],
      attacksIntro:
        'Real-world RSA deployments defend against algebraic, hash-collision, and side-channel attacks using standardized padding and strong hashes.',
      attacks: [
        {
          method: 'Modulus Factorization (GNFS)',
          category: 'search',
          howItWorks:
            'Factors n into p and q to compute φ(n) and recover private exponent d directly.',
          mitigation:
            'Use ≥2048-bit (or 3072-bit) randomly generated primes and plan post-quantum migration (ML-DSA).',
        },
        {
          method: 'Existential / Blinding Forgery',
          category: 'statistical',
          howItWorks:
            'Manipulates unpadded textbook RSA math so an attacker generates valid signatures for arbitrary integers.',
          mitigation:
            'Always apply randomized padding (RSASSA-PSS) with SHA-256 or SHA-3.',
        },
        {
          method: 'Hash Collision Attack (MD5/SHA-1)',
          category: 'statistical',
          howItWorks:
            'Creates two different documents sharing the same weak hash digest so one valid signature matches both.',
          mitigation:
            'Ban MD5 and SHA-1 completely; enforce SHA-256, SHA-384, or SHA-3.',
        },
      ],
      algorithmsIntro:
        'RSA Digital Signatures sit alongside elliptic-curve and post-quantum signature schemes in modern PKI.',
      algorithms: [
        {
          name: 'Textbook RSA (Small Primes, Unpadded)',
          tier: 'manual',
          usage: 'Raw educational signing S = h^d mod n with small primes and FNV hash.',
          securityLevel: 'Unsafe for Production — educational demonstration only.',
          securityTone: 'low',
        },
        {
          name: 'RSA-PSS (2048 / 3072-bit + SHA-256)',
          tier: 'modern',
          usage: 'Standardized probabilistic signature padding used across TLS 1.3, code signing, and PKI.',
          securityLevel: 'Very High — widely trusted classical public-key standard.',
          securityTone: 'very-high',
        },
        {
          name: 'Ed25519 & ML-DSA (Dilithium)',
          tier: 'modern',
          usage: 'Fast elliptic-curve signing (Ed25519) and NIST post-quantum lattice signing (FIPS 204 ML-DSA).',
          securityLevel: 'Very High / Quantum-Resistant (ML-DSA).',
          securityTone: 'very-high',
        },
      ],
      securitySummary: {
        manual:
          'Conceptually clear for learning modular exponentiation, yet raw small-prime educational parameters are never secure.',
        modern:
          'With 2048–3072-bit primes, SHA-256+, and RSA-PSS padding, RSA Digital Signatures remain secure today against classical computers (with long-term plans for post-quantum ML-DSA).',
      },
    },
    challenges: [
      {
        id: 'rsa-ch-1',
        title: 'Sign a Transfer Message',
        mode: 'encrypt',
        prompt: 'Compute RSA signature S for "TRANSFER 500 USD" using p=61, q=53, e=17.',
        inputText: 'TRANSFER 500 USD',
        rsaP: 61,
        rsaQ: 53,
        rsaE: 17,
        hint: 'n=3233, d=2753, h = FNV1a("TRANSFER 500 USD") mod 3233 = 1778 -> 1778^2753 mod 3233.',
      },
      {
        id: 'rsa-ch-2',
        title: 'Verify Valid Signature',
        mode: 'decrypt',
        prompt: 'Verify signature 1278 against "TRANSFER 500 USD" (p=61, q=53, e=17). Type VALID or INVALID.',
        inputText: 'TRANSFER 500 USD',
        rsaP: 61,
        rsaQ: 53,
        rsaE: 17,
        signatureInput: '1278',
        hint: 'Compute 1278^17 mod 3233 and compare with h mod 3233.',
      },
      {
        id: 'rsa-ch-3',
        title: 'Detect Tampered Message',
        mode: 'decrypt',
        prompt: 'Verify signature 1278 against tampered message "TRANSFER 900 USD" (p=61, q=53, e=17). Type VALID or INVALID.',
        inputText: 'TRANSFER 900 USD',
        rsaP: 61,
        rsaQ: 53,
        rsaE: 17,
        signatureInput: '1278',
        hint: 'Changing "5" to "9" changes the digest h completely, so h′ != h.',
      },
    ],
  },
};
