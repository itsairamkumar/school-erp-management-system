/**
 * ============================================================================
 * Advanced School Management System (School ERP) — Frontend Engine (app.js)
 * ============================================================================
 * - Strict RBAC Enforcement (UI + State Scoping)
 * - Google Apps Script REST API Client (text/plain;charset=utf-8 CORS pattern)
 * - LocalStorage Caching & Offline Mutation Sync Queue
 * - Built-in Local Sandbox Engine when no GAS Web App URL is configured
 * - Native <dialog> Modals, Responsive Scroll-Snap Drawer & Print Renderers
 * ============================================================================
 */
(() => {
  'use strict';

  const DEFAULT_GAS_URL = 'https://script.google.com/macros/s/AKfycbxP80JxlTxGzS668o0ynVSdFOEklW2jhDLNuq5Npew6IJSC4yi0NkClF0KmjgcFaKzI/exec';

  const STORAGE_KEYS = {
    GAS_URL: 'erp_gas_url',
    TOKEN: 'erp_session_token',
    USER: 'erp_session_user',
    BOOTSTRAP_CACHE: 'erp_bootstrap_cache',
    SYNC_VERSION: 'erp_sync_version',
    OFFLINE_QUEUE: 'erp_offline_queue',
    SANDBOX_DB: 'erp_sandbox_db',
    SIDEBAR_COLLAPSED: 'erp_sidebar_collapsed'
  };

  const ROLE_NAV = {
    ADMIN: [
      { id: 'dashboard', label: 'Dashboard', icon: 'home', group: '' },
      { id: 'students', label: 'Students', icon: 'cap', group: '' },
      { id: 'attendance', label: 'Attendance', icon: 'calendar', group: '' },
      { id: 'fees', label: 'Fees & Receipts', icon: 'wallet', group: '' },
      { id: 'exams', label: 'Exams & Marks', icon: 'award', group: '' },
      { id: 'timetable', label: 'Class Routine', icon: 'clock', group: '' },
      { id: 'notices', label: 'Notices', icon: 'file', group: 'ACCOUNT' },
      { id: 'users', label: 'Users & Audit', icon: 'shield', group: 'ACCOUNT' },
      { id: 'settings', label: 'Settings & DB', icon: 'settings', group: 'ACCOUNT' }
    ],
    TEACHER: [
      { id: 'dashboard', label: 'Dashboard', icon: 'home', group: '' },
      { id: 'students', label: 'Students', icon: 'cap', group: '' },
      { id: 'attendance', label: 'Attendance', icon: 'calendar', group: '' },
      { id: 'exams', label: 'Exams & Marks', icon: 'award', group: '' },
      { id: 'timetable', label: 'Class Routine', icon: 'clock', group: '' },
      { id: 'notices', label: 'Notices', icon: 'file', group: 'ACCOUNT' }
    ],
    ACCOUNTANT: [
      { id: 'dashboard', label: 'Dashboard', icon: 'home', group: '' },
      { id: 'students', label: 'Students', icon: 'cap', group: '' },
      { id: 'fees', label: 'Fees & Receipts', icon: 'wallet', group: '' },
      { id: 'notices', label: 'Notices', icon: 'file', group: 'ACCOUNT' }
    ],
    PARENT: [
      { id: 'dashboard', label: 'Child Overview', icon: 'home', group: '' },
      { id: 'attendance', label: 'Attendance', icon: 'calendar', group: '' },
      { id: 'fees', label: 'Fee History', icon: 'wallet', group: '' },
      { id: 'exams', label: 'Report Card', icon: 'award', group: '' },
      { id: 'timetable', label: 'Timetable', icon: 'clock', group: '' },
      { id: 'notices', label: 'Notices', icon: 'file', group: 'ACCOUNT' }
    ]
  };

  const NAV_ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="8.5" cy="8.5" r="2.6"/><circle cx="15.5" cy="8.5" r="2.6"/><circle cx="8.5" cy="15.5" r="2.6"/><circle cx="15.5" cy="15.5" r="2.6"/></svg>',
    cap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 4L2 9l10 5 10-5-10-5z"/><path d="M6 11.5v4.5c0 1.8 2.7 3 6 3s6-1.2 6-3v-4.5"/><path d="M22 9v6" stroke-linecap="round"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M9 15l2 2 4-4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="2" y="6" width="20" height="14" rx="2.5"/><path d="M16 13h4M6 6V4.5A1.5 1.5 0 017.5 3h9A1.5 1.5 0 0118 4.5V6" stroke-linecap="round"/></svg>',
    award: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="9" r="5"/><path d="M9 13.5L7.5 21l4.5-2.5L16.5 21 15 13.5" stroke-linejoin="round"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2" stroke-linecap="round"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5z"/><path d="M14 3v5h5M9 13h6M9 17h4" stroke-linecap="round"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z" stroke-linejoin="round"/><path d="M9.5 12l1.8 1.8 3.5-3.8" stroke-linecap="round"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09a1.65 1.65 0 00-1-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09a1.65 1.65 0 001.51-1 1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33h.01a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51h.01a1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82v.01a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>'
  };

  const AVATAR_PALETTE = ['#7c3aed', '#2563eb', '#059669', '#d97706', '#e11d48', '#0891b2'];

  const savedGasUrl = localStorage.getItem(STORAGE_KEYS.GAS_URL);

  const state = {
    gasUrl: savedGasUrl !== null ? savedGasUrl : DEFAULT_GAS_URL,
    token: localStorage.getItem(STORAGE_KEYS.TOKEN) || sessionStorage.getItem(STORAGE_KEYS.TOKEN) || '',
    user: safeJsonParse(localStorage.getItem(STORAGE_KEYS.USER) || sessionStorage.getItem(STORAGE_KEYS.USER), null),
    authMode: 'signin',
    demoResetOtp: '',
    resetIdentifier: '',
    currentView: 'dashboard',
    settings: {},
    feeStructure: [],
    students: [],
    attendance: [],
    todayAttendanceSummary: null,
    fees: [],
    feeSummary: null,
    exams: [],
    timetable: [],
    notices: [],
    users: [],
    auditLogs: [],
    offlineQueue: safeJsonParse(localStorage.getItem(STORAGE_KEYS.OFFLINE_QUEUE), []),
    attendanceDraft: {},
    marksDraft: {},
    selectedStarIds: new Set(['STU-1002']),
    teacherMyScheduleOnly: false,
    confirmCallback: null
  };

  /* ========================================================================
   * Utility & Security Helpers
   * ======================================================================== */
  function $(id) {
    return document.getElementById(id);
  }

  function safeJsonParse(str, fallback) {
    if (!str) return fallback;
    try { return JSON.parse(str); } catch { return fallback; }
  }

  function esc(val) {
    return String(val === undefined || val === null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function setHtml(el, htmlString) {
    if (!el) return;
    el.innerHTML = htmlString;
    if (el.tagName === 'TBODY') {
      const table = el.closest('table.stackable-table');
      if (table) {
        const headers = Array.from(table.querySelectorAll('thead th'))
          .filter((th) => !th.hidden)
          .map((th) => th.textContent.trim());
        el.querySelectorAll('tr').forEach((tr) => {
          const cells = tr.querySelectorAll('td');
          if (cells.length === 1 && cells[0].hasAttribute('colspan')) return;
          cells.forEach((td, idx) => {
            if (headers[idx]) td.dataset.label = headers[idx];
          });
        });
      }
    }
  }

  function todayYMD() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function addDaysYMD(offset) {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function formatMoney(val) {
    const num = Number(val) || 0;
    const currency = state.settings.currency || 'INR';
    if (currency === 'INR') {
      return '₹' + num.toLocaleString('en-IN');
    }
    return currency + ' ' + num.toLocaleString('en-US');
  }

  function initials(name) {
    const parts = String(name || 'U').trim().split(/\s+/);
    return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || 'U';
  }

  function avatarColor(str) {
    let hash = 0;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) hash = s.charCodeAt(i) + ((hash << 5) - hash);
    return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
  }

  function computeGrade(obtained, maxMarks) {
    const maxV = Number(maxMarks) || 100;
    const obtV = Number(obtained) || 0;
    const pct = maxV > 0 ? (obtV / maxV) * 100 : 0;
    if (pct >= 90) return 'A+';
    if (pct >= 80) return 'A';
    if (pct >= 70) return 'B+';
    if (pct >= 60) return 'B';
    if (pct >= 50) return 'C';
    if (pct >= 35) return 'D';
    return 'F';
  }

  function announce(msg, assertive = false) {
    const el = $(assertive ? 'live-assertive' : 'live-polite');
    if (el) {
      el.textContent = '';
      setTimeout(() => { el.textContent = msg; }, 30);
    }
  }

  function showToast(message, type = 'info') {
    const container = $('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast-item toast-${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    announce(message, type === 'error');
    setTimeout(() => {
      toast.remove();
    }, 3800);
  }

  function canAccessView(role, viewId) {
    const allowed = ROLE_NAV[String(role || '').toUpperCase()] || [];
    return allowed.some((item) => item.id === viewId);
  }

  function numberToWords(num) {
    const n = Math.floor(Number(num) || 0);
    if (n === 0) return 'Zero';
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
      'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    function twoDigit(x) {
      if (x < 20) return ones[x];
      return tens[Math.floor(x / 10)] + (x % 10 ? ' ' + ones[x % 10] : '');
    }
    function threeDigit(x) {
      if (x < 100) return twoDigit(x);
      return ones[Math.floor(x / 100)] + ' Hundred' + (x % 100 ? ' ' + twoDigit(x % 100) : '');
    }
    let out = '';
    const crore = Math.floor(n / 10000000);
    const lakh = Math.floor((n % 10000000) / 100000);
    const thousand = Math.floor((n % 100000) / 1000);
    const rest = n % 1000;
    if (crore) out += twoDigit(crore) + ' Crore ';
    if (lakh) out += twoDigit(lakh) + ' Lakh ';
    if (thousand) out += twoDigit(thousand) + ' Thousand ';
    if (rest) out += threeDigit(rest);
    return out.trim() + ' Only';
  }

  /* ========================================================================
   * Local Sandbox Engine (Mirrors Code.gs when GAS Web App URL is unset)
   * ======================================================================== */
  function createInitialSandboxDB() {
    const settings = {
      school_name: "St. Xavier's International Academy",
      tagline: 'Excellence in Education & Character',
      affiliation_no: 'CBSE-1530294',
      session: '2026-27',
      currency: 'INR',
      address: 'Knowledge Park, Sector 4, Bhubaneswar',
      phone: '+91-674-2550199'
    };

    const feeStructure = [];
    for (let c = 1; c <= 10; c++) {
      const tuition = 18000 + c * 2000;
      const exam = 2000 + (c >= 9 ? 1500 : 500);
      const transport = 6000;
      const lab = c >= 6 ? 3500 : 1500;
      feeStructure.push({
        Class: `Class ${c}`,
        TuitionFee: tuition,
        ExamFee: exam,
        TransportFee: transport,
        LabFee: lab,
        TotalAnnualFee: tuition + exam + transport + lab
      });
    }

    const users = [
      { UserID: 'USR-01', Username: 'admin', FullName: 'Dr. R.K. Sharma (Principal)', PIN: '1234', Role: 'ADMIN', AssignedClass: 'ALL', LinkedStudentID: '', Status: 'ACTIVE', LastLogin: '' },
      { UserID: 'USR-02', Username: 'teacher', FullName: 'Ananya Verma (Senior Teacher)', PIN: '2222', Role: 'TEACHER', AssignedClass: 'Class 10-A', LinkedStudentID: '', Status: 'ACTIVE', LastLogin: '' },
      { UserID: 'USR-03', Username: 'accountant', FullName: 'Suresh Nair (Accounts Officer)', PIN: '3333', Role: 'ACCOUNTANT', AssignedClass: 'ALL', LinkedStudentID: '', Status: 'ACTIVE', LastLogin: '' },
      { UserID: 'USR-04', Username: 'parent', FullName: 'Rajesh Das (Parent of Aarav)', PIN: '4444', Role: 'PARENT', AssignedClass: '', LinkedStudentID: 'STU-1001', Status: 'ACTIVE', LastLogin: '' }
    ];

    const demoRaw = [
      ['STU-1001', 'ADM-2026-001', 'Aarav Das', 'Class 10', 'A', 1, '2011-04-12', 'Male', 'Rajesh Das', '9861045101', 'rajesh.das@example.com', 'Plot 42, Saheed Nagar, Bhubaneswar', 'O+', 51000],
      ['STU-1002', 'ADM-2026-002', 'Diya Mohanty', 'Class 10', 'A', 2, '2011-07-19', 'Female', 'Subrat Mohanty', '9861045102', 'subrat.m@example.com', 'Lane 3, Jayadev Vihar, Bhubaneswar', 'A+', 51000],
      ['STU-1003', 'ADM-2026-003', 'Ishaan Patnaik', 'Class 10', 'A', 3, '2011-02-28', 'Male', 'Manoj Patnaik', '9861045103', 'manoj.p@example.com', 'Sector 5, Niladri Vihar, Bhubaneswar', 'B+', 51000],
      ['STU-1004', 'ADM-2026-004', 'Kavya Senapati', 'Class 10', 'A', 4, '2011-09-05', 'Female', 'Debasis Senapati', '9861045104', 'debasis.s@example.com', 'Nayapalli IRC Village, Bhubaneswar', 'AB+', 51000],
      ['STU-1005', 'ADM-2026-005', 'Rohan Mishra', 'Class 10', 'A', 5, '2011-11-14', 'Male', 'Prakash Mishra', '9861045105', 'prakash.m@example.com', 'Khandagiri Bari, Bhubaneswar', 'O-', 51000],
      ['STU-1006', 'ADM-2026-006', 'Anika Rout', 'Class 10', 'A', 6, '2011-06-21', 'Female', 'Santosh Rout', '9861045106', 'santosh.r@example.com', 'Patia KIIT Square, Bhubaneswar', 'A-', 51000],
      ['STU-1007', 'ADM-2026-007', 'Vivaan Tripathy', 'Class 9', 'A', 1, '2012-03-10', 'Male', 'Alok Tripathy', '9861045107', 'alok.t@example.com', 'Unit 8, Gopabandhu Nagar, Bhubaneswar', 'B+', 49000],
      ['STU-1008', 'ADM-2026-008', 'Meera Panda', 'Class 9', 'A', 2, '2012-08-17', 'Female', 'Sushil Panda', '9861045108', 'sushil.p@example.com', 'Bapuji Nagar Main Road, Bhubaneswar', 'O+', 49000],
      ['STU-1009', 'ADM-2026-009', 'Arjun Nayak', 'Class 9', 'A', 3, '2012-01-25', 'Male', 'Bikram Nayak', '9861045109', 'bikram.n@example.com', 'Chandrasekharpur Phase 2, Bhubaneswar', 'A+', 49000],
      ['STU-1010', 'ADM-2026-010', 'Sanya Behera', 'Class 9', 'A', 4, '2012-10-03', 'Female', 'Ramesh Behera', '9861045110', 'ramesh.b@example.com', 'Rasulgarh Industrial Estate, Bhubaneswar', 'B-', 49000],
      ['STU-1011', 'ADM-2026-011', 'Kabir Sahoo', 'Class 9', 'A', 5, '2012-05-30', 'Male', 'Gautam Sahoo', '9861045111', 'gautam.s@example.com', 'Old Town Lingaraj Road, Bhubaneswar', 'AB+', 49000],
      ['STU-1012', 'ADM-2026-012', 'Naira Swain', 'Class 8', 'A', 1, '2013-07-08', 'Female', 'Tapan Swain', '9861045112', 'tapan.s@example.com', 'Pokhariput Phase 1, Bhubaneswar', 'O+', 46000],
      ['STU-1013', 'ADM-2026-013', 'Devansh Kar', 'Class 8', 'A', 2, '2013-12-11', 'Male', 'Sanjay Kar', '9861045113', 'sanjay.k@example.com', 'Baramunda Housing Board, Bhubaneswar', 'A+', 46000],
      ['STU-1014', 'ADM-2026-014', 'Tara Parida', 'Class 8', 'A', 3, '2013-03-19', 'Female', 'Ashok Parida', '9861045114', 'ashok.p@example.com', 'Kalinga Nagar K8, Bhubaneswar', 'B+', 46000],
      ['STU-1015', 'ADM-2026-015', 'Reyansh Jena', 'Class 8', 'A', 4, '2013-09-27', 'Male', 'Hemant Jena', '9861045115', 'hemant.j@example.com', 'Dumduma Phase 3, Bhubaneswar', 'O+', 46000]
    ];

    const students = demoRaw.map((d) => ({
      StudentID: d[0], AdmissionNo: d[1], FullName: d[2], Class: d[3], Section: d[4],
      RollNo: d[5], DOB: d[6], Gender: d[7], ParentName: d[8], Phone: d[9],
      Email: d[10], Address: d[11], BloodGroup: d[12], TotalAnnualFee: d[13],
      Status: 'ACTIVE', CreatedAt: todayYMD() + ' 08:30:00'
    }));

    const attendance = [];
    const dates = [addDaysYMD(-2), addDaysYMD(-1), todayYMD()];
    const statuses = ['PRESENT', 'PRESENT', 'PRESENT', 'LATE', 'PRESENT', 'ABSENT'];
    let attSeq = 1;
    dates.forEach((dt, dIdx) => {
      students.forEach((s, sIdx) => {
        let st = statuses[(sIdx + dIdx) % statuses.length];
        if (s.StudentID === 'STU-1001' && dIdx === 2) st = 'PRESENT';
        attendance.push({
          RecordID: `ATT-${dt.replace(/-/g, '')}-${String(attSeq++).padStart(3, '0')}`,
          Date: dt, Class: s.Class, Section: s.Section, StudentID: s.StudentID,
          StudentName: s.FullName, Status: st,
          Remarks: st === 'LATE' ? 'Arrived 10 mins late' : (st === 'ABSENT' ? 'Parent informed' : ''),
          MarkedBy: s.Class === 'Class 10' ? 'teacher' : 'admin',
          Timestamp: dt + ' 09:00:00'
        });
      });
    });

    const fees = [
      { ReceiptNo: 'REC-2026-0001', Date: addDaysYMD(-18), Timestamp: todayYMD(), StudentID: 'STU-1001', StudentName: 'Aarav Das', ClassSection: 'Class 10-A', FeeHead: 'Tuition Fee (Term 1)', AmountPaid: 20000, Discount: 0, PaymentMode: 'UPI', ReferenceNo: 'UPI629104812', BalanceAfter: 31000, CollectedBy: 'accountant' },
      { ReceiptNo: 'REC-2026-0002', Date: addDaysYMD(-15), Timestamp: todayYMD(), StudentID: 'STU-1001', StudentName: 'Aarav Das', ClassSection: 'Class 10-A', FeeHead: 'Lab & Exam Fee', AmountPaid: 7000, Discount: 1000, PaymentMode: 'Bank Transfer', ReferenceNo: 'NEFT8821045', BalanceAfter: 23000, CollectedBy: 'accountant' },
      { ReceiptNo: 'REC-2026-0003', Date: addDaysYMD(-12), Timestamp: todayYMD(), StudentID: 'STU-1002', StudentName: 'Diya Mohanty', ClassSection: 'Class 10-A', FeeHead: 'Annual Full Fee', AmountPaid: 49000, Discount: 2000, PaymentMode: 'Bank Transfer', ReferenceNo: 'IMPS9912451', BalanceAfter: 0, CollectedBy: 'accountant' },
      { ReceiptNo: 'REC-2026-0004', Date: addDaysYMD(-10), Timestamp: todayYMD(), StudentID: 'STU-1003', StudentName: 'Ishaan Patnaik', ClassSection: 'Class 10-A', FeeHead: 'Tuition Fee (Term 1)', AmountPaid: 25000, Discount: 0, PaymentMode: 'Card', ReferenceNo: 'POS4481209', BalanceAfter: 26000, CollectedBy: 'accountant' },
      { ReceiptNo: 'REC-2026-0005', Date: addDaysYMD(-8), Timestamp: todayYMD(), StudentID: 'STU-1004', StudentName: 'Kavya Senapati', ClassSection: 'Class 10-A', FeeHead: 'Tuition Fee (Term 1)', AmountPaid: 30000, Discount: 0, PaymentMode: 'UPI', ReferenceNo: 'UPI771230419', BalanceAfter: 21000, CollectedBy: 'accountant' },
      { ReceiptNo: 'REC-2026-0006', Date: addDaysYMD(-5), Timestamp: todayYMD(), StudentID: 'STU-1007', StudentName: 'Vivaan Tripathy', ClassSection: 'Class 9-A', FeeHead: 'Tuition + Transport', AmountPaid: 28000, Discount: 0, PaymentMode: 'Cash', ReferenceNo: 'CASH-0091', BalanceAfter: 21000, CollectedBy: 'accountant' },
      { ReceiptNo: 'REC-2026-0007', Date: addDaysYMD(-3), Timestamp: todayYMD(), StudentID: 'STU-1008', StudentName: 'Meera Panda', ClassSection: 'Class 9-A', FeeHead: 'Annual Full Fee', AmountPaid: 47000, Discount: 2000, PaymentMode: 'UPI', ReferenceNo: 'UPI992018412', BalanceAfter: 0, CollectedBy: 'accountant' },
      { ReceiptNo: 'REC-2026-0008', Date: todayYMD(), Timestamp: todayYMD(), StudentID: 'STU-1012', StudentName: 'Naira Swain', ClassSection: 'Class 8-A', FeeHead: 'Tuition Fee (Term 1)', AmountPaid: 22000, Discount: 0, PaymentMode: 'UPI', ReferenceNo: 'UPI550192834', BalanceAfter: 24000, CollectedBy: 'admin' }
    ];

    const subjects = ['Mathematics', 'Science', 'English', 'Social Studies', 'Computer Science'];
    const c10Scores = [
      [96, 94, 91, 89, 98],
      [98, 95, 94, 92, 97],
      [84, 88, 79, 82, 91],
      [91, 89, 95, 90, 88],
      [76, 72, 80, 74, 83],
      [88, 92, 87, 85, 90]
    ];
    const exams = [];
    let mrkSeq = 1;
    for (let i = 0; i < 6; i++) {
      const stu = students[i];
      subjects.forEach((subj, sj) => {
        const obt = c10Scores[i][sj];
        exams.push({
          MarkID: `MRK-${String(mrkSeq++).padStart(4, '0')}`,
          ExamName: 'Mid-Term 2026', AcademicYear: '2026-27',
          Class: stu.Class, Section: stu.Section, StudentID: stu.StudentID, StudentName: stu.FullName,
          Subject: subj, MaxMarks: 100, ObtainedMarks: obt, Grade: computeGrade(obt, 100),
          Remarks: obt >= 90 ? 'Outstanding performance' : 'Very good progress',
          UpdatedBy: 'teacher'
        });
      });
    }
    const extraScores = [
      [6, 89, 86, 82, 80, 91],
      [7, 93, 91, 90, 88, 94],
      [11, 87, 85, 91, 84, 89]
    ];
    extraScores.forEach((row) => {
      const stu = students[row[0]];
      subjects.forEach((subj, sj) => {
        const obt = row[sj + 1];
        exams.push({
          MarkID: `MRK-${String(mrkSeq++).padStart(4, '0')}`,
          ExamName: 'Mid-Term 2026', AcademicYear: '2026-27',
          Class: stu.Class, Section: stu.Section, StudentID: stu.StudentID, StudentName: stu.FullName,
          Subject: subj, MaxMarks: 100, ObtainedMarks: obt, Grade: computeGrade(obt, 100),
          Remarks: 'Consistent effort', UpdatedBy: 'admin'
        });
      });
    });

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const times = ['08:30 - 09:15', '09:15 - 10:00', '10:15 - 11:00', '11:00 - 11:45', '12:15 - 13:00', '13:00 - 13:45'];
    const rot10 = [
      ['Mathematics', 'teacher', 'Ananya Verma', 'R-101'],
      ['Science', 'r_kulkarni', 'Dr. R. Kulkarni', 'Lab-2'],
      ['English', 'p_menon', 'Priya Menon', 'R-101'],
      ['Social Studies', 's_bose', 'Subhash Bose', 'R-102'],
      ['Computer Science', 'teacher', 'Ananya Verma', 'CS-Lab'],
      ['Physical Ed.', 'a_singh', 'Coach A. Singh', 'Ground']
    ];
    const rot9 = [
      ['English', 'p_menon', 'Priya Menon', 'R-201'],
      ['Mathematics', 'teacher', 'Ananya Verma', 'R-201'],
      ['Science', 'r_kulkarni', 'Dr. R. Kulkarni', 'Lab-1'],
      ['Computer Science', 'teacher', 'Ananya Verma', 'CS-Lab'],
      ['Social Studies', 's_bose', 'Subhash Bose', 'R-202'],
      ['Art & Music', 'm_roy', 'Meenakshi Roy', 'Studio']
    ];
    const timetable = [];
    let ttSeq = 1;
    days.forEach((day, dIdx) => {
      for (let p = 0; p < 6; p++) {
        const a = rot10[(p + dIdx) % 6];
        timetable.push({ SlotID: `TT-${String(ttSeq++).padStart(3, '0')}`, Class: 'Class 10', Section: 'A', DayOfWeek: day, PeriodNo: p + 1, TimeSlot: times[p], Subject: a[0], TeacherUsername: a[1], TeacherName: a[2], RoomNo: a[3] });
        const b = rot9[(p + dIdx) % 6];
        timetable.push({ SlotID: `TT-${String(ttSeq++).padStart(3, '0')}`, Class: 'Class 9', Section: 'A', DayOfWeek: day, PeriodNo: p + 1, TimeSlot: times[p], Subject: b[0], TeacherUsername: b[1], TeacherName: b[2], RoomNo: b[3] });
      }
    });

    const notices = [
      { NoticeID: 'NTC-001', Date: todayYMD(), Title: 'Annual Science & Robotics Exhibition 2026', Message: 'All students of Class 8 to Class 10 are invited to submit working prototypes for the Inter-School STEM Expo by Friday.', TargetAudience: 'ALL', TargetClass: 'ALL', PostedBy: 'Dr. R.K. Sharma (Principal)', Priority: 'HIGH' },
      { NoticeID: 'NTC-002', Date: addDaysYMD(-1), Title: 'Mid-Term Parent-Teacher Meeting (PTM)', Message: 'PTM for Class 10-A and Class 9-A will be held this Saturday from 09:30 AM to 01:00 PM in respective classrooms.', TargetAudience: 'PARENTS', TargetClass: 'ALL', PostedBy: 'Ananya Verma (Senior Teacher)', Priority: 'URGENT' },
      { NoticeID: 'NTC-003', Date: addDaysYMD(-3), Title: 'Term 2 Tuition Fee Due Date Reminder', Message: 'Parents are requested to clear pending Term 2 tuition balances by the 25th of this month via UPI or Accounts Desk.', TargetAudience: 'PARENTS', TargetClass: 'ALL', PostedBy: 'Suresh Nair (Accounts Officer)', Priority: 'HIGH' },
      { NoticeID: 'NTC-004', Date: addDaysYMD(-5), Title: 'Mathematics Olympiad Practice Sheet', Message: 'Class 10-A students should complete Chapter 7 Quadratic Equations problem set before Monday morning lab.', TargetAudience: 'STUDENTS', TargetClass: 'Class 10-A', PostedBy: 'Ananya Verma (Senior Teacher)', Priority: 'NORMAL' }
    ];

    const auditLogs = [
      { Timestamp: todayYMD() + ' 08:45:10', Username: 'system', Role: 'SYSTEM', Action: 'DATABASE_SETUP', Details: 'Initialized 10 relational sheets with demo dataset.' }
    ];

    return { settings, feeStructure, users, students, attendance, fees, exams, timetable, notices, auditLogs };
  }

  function getSandboxDB() {
    let db = safeJsonParse(localStorage.getItem(STORAGE_KEYS.SANDBOX_DB), null);
    if (!db) {
      db = createInitialSandboxDB();
      localStorage.setItem(STORAGE_KEYS.SANDBOX_DB, JSON.stringify(db));
    }
    return db;
  }

  function saveSandboxDB(db) {
    localStorage.setItem(STORAGE_KEYS.SANDBOX_DB, JSON.stringify(db));
  }

  function sandboxComputeStudentTotals(student, fees) {
    if (!student) return { annualFee: 0, totalPaid: 0, totalDiscount: 0, balanceDue: 0 };
    const annual = Number(student.TotalAnnualFee) || 0;
    const stuFees = fees.filter((f) => f.StudentID === student.StudentID);
    const paid = stuFees.reduce((s, r) => s + (Number(r.AmountPaid) || 0), 0);
    const disc = stuFees.reduce((s, r) => s + (Number(r.Discount) || 0), 0);
    return { annualFee: annual, totalPaid: paid, totalDiscount: disc, balanceDue: Math.max(0, annual - paid - disc) };
  }

  function sandboxFindUser(db, rawIdentifier) {
    const needle = String(rawIdentifier || '').trim().toLowerCase();
    if (!needle) return null;
    const direct = db.users.find((u) => String(u.Username || '').toLowerCase() === needle);
    if (direct) return direct;

    const digits = needle.replace(/\D/g, '');
    const byMeta = db.users.find((u) => {
      if (u.Email && String(u.Email).toLowerCase() === needle) return true;
      if (digits.length >= 10 && u.Phone && String(u.Phone).replace(/\D/g, '') === digits) return true;
      return false;
    });
    if (byMeta) return byMeta;

    return db.users.find((u) => {
      if (!u.LinkedStudentID) return false;
      const stu = (db.students || []).find((s) => s.StudentID === u.LinkedStudentID);
      if (!stu) return false;
      if (stu.Email && String(stu.Email).toLowerCase() === needle) return true;
      if (digits.length >= 10 && stu.Phone && String(stu.Phone).replace(/\D/g, '') === digits) return true;
      return false;
    }) || null;
  }

  function maskContactTarget(str) {
    const val = String(str || '').trim();
    if (!val) return 'registered account';
    if (val.includes('@')) {
      const [name, domain] = val.split('@');
      const prefix = name.length <= 2 ? `${name[0] || '*'}***` : `${name.slice(0, 2)}***`;
      return `${prefix}@${domain}`;
    }
    const digits = val.replace(/\D/g, '');
    if (digits.length >= 10) return `******${digits.slice(-4)}`;
    return val.length <= 3 ? `${val[0]}***` : `${val.slice(0, 2)}***${val.slice(-1)}`;
  }

  function executeSandboxAction(action, payload) {
    const db = getSandboxDB();
    if (!db.resetOtps) db.resetOtps = {};
    const user = state.user;
    const nowStr = `${todayYMD()} ${new Date().toTimeString().slice(0, 8)}`;

    const addAudit = (uName, rName, act, det) => {
      db.auditLogs.push({ Timestamp: nowStr, Username: uName, Role: rName, Action: act, Details: det });
    };

    const requireRole = (roles) => {
      if (!user) return { success: false, error: 'Unauthorized or insufficient permissions' };
      if (roles.length && !roles.includes(user.role)) return { success: false, error: 'Unauthorized or insufficient permissions' };
      return null;
    };

    switch (action) {
      case 'ping':
        return { success: true, initialized: true, schoolName: db.settings.school_name, session: db.settings.session };

      case 'setup':
        saveSandboxDB(db);
        return { success: true, message: 'Local Sandbox database verified across all 10 tables.' };

      case 'reset_demo_data': {
        const err = requireRole(['ADMIN']);
        if (err) return err;
        const fresh = createInitialSandboxDB();
        saveSandboxDB(fresh);
        return { success: true, message: 'Demo dataset reset successfully.' };
      }

      case 'login': {
        const uname = String(payload.username || '').trim().toLowerCase();
        const pin = String(payload.pin || '').trim();
        const found = sandboxFindUser(db, uname);
        if (!found || found.Status !== 'ACTIVE' || String(found.PIN) !== pin) {
          addAudit(uname, found ? found.Role : 'UNKNOWN', 'LOGIN_FAILED', 'Invalid credentials in sandbox.');
          saveSandboxDB(db);
          return { success: false, error: 'Invalid username or security credentials.' };
        }
        found.LastLogin = nowStr;
        addAudit(found.Username, found.Role, 'LOGIN_SUCCESS', 'Authenticated in Local Sandbox.');
        saveSandboxDB(db);
        return {
          success: true,
          token: 'SANDBOX-' + Math.random().toString(36).slice(2),
          user: {
            userId: found.UserID,
            username: found.Username,
            fullName: found.FullName,
            role: found.Role,
            assignedClass: found.AssignedClass || '',
            linkedStudentId: found.LinkedStudentID || ''
          }
        };
      }

      case 'register':
      case 'signup': {
        const fullName = String(payload.fullName || '').trim();
        const uname = String(payload.username || '').trim().toLowerCase();
        const email = String(payload.email || (uname.includes('@') ? uname : '')).trim().toLowerCase();
        const pin = String(payload.pin || '').trim();
        let role = String(payload.role || 'PARENT').trim().toUpperCase();
        if (!['PARENT', 'TEACHER', 'ACCOUNTANT', 'ADMIN'].includes(role)) role = 'PARENT';

        if (!fullName || fullName.length < 2) {
          return { success: false, error: 'Please enter your full name (at least 2 characters).' };
        }
        if (!uname || uname.length < 3 || /\s/.test(uname)) {
          return { success: false, error: 'Username or email must be at least 3 characters without spaces.' };
        }
        if (!pin || pin.length < 4) {
          return { success: false, error: 'Security PIN / Password must be at least 4 characters.' };
        }
        if (sandboxFindUser(db, uname)) {
          return { success: false, error: `An account with "${uname}" already exists. Please sign in instead.` };
        }
        if (email && email !== uname && sandboxFindUser(db, email)) {
          return { success: false, error: `Recovery email "${email}" is already linked to an account.` };
        }

        let assignedClass = String(payload.assignedClass || '').trim();
        let linkedStudentId = String(payload.linkedStudentId || '').trim().toUpperCase();
        if (role === 'PARENT') {
          assignedClass = '';
          if (linkedStudentId) {
            const matchedStu = db.students.find((s) =>
              s.StudentID.toUpperCase() === linkedStudentId || s.AdmissionNo.toUpperCase() === linkedStudentId
            );
            linkedStudentId = matchedStu ? matchedStu.StudentID : linkedStudentId;
          } else {
            const byEmail = email ? db.students.find((s) => String(s.Email || '').toLowerCase() === email) : null;
            linkedStudentId = byEmail ? byEmail.StudentID : (db.students[0]?.StudentID || 'STU-1001');
          }
        } else if (role === 'TEACHER') {
          linkedStudentId = '';
          if (!assignedClass) assignedClass = 'Class 10-A';
        } else {
          linkedStudentId = '';
          assignedClass = 'ALL';
        }

        const maxNum = db.users.reduce((mx, u) => Math.max(mx, parseInt(String(u.UserID).replace(/\D/g, ''), 10) || 0), 0);
        const newId = `USR-${String(maxNum + 1).padStart(2, '0')}`;
        const newUser = {
          UserID: newId,
          Username: uname,
          FullName: fullName,
          PIN: pin,
          Role: role,
          AssignedClass: assignedClass,
          LinkedStudentID: linkedStudentId,
          Email: email,
          Status: 'ACTIVE',
          LastLogin: nowStr,
          localOverride: Boolean(payload._markLocalOverride)
        };
        db.users.push(newUser);
        addAudit(uname, role, 'USER_SIGNUP', `Registered portal account ${newId} (${role}).`);
        saveSandboxDB(db);

        return {
          success: true,
          message: 'Account created successfully! Welcome to the portal.',
          token: 'SANDBOX-' + Math.random().toString(36).slice(2),
          user: {
            userId: newUser.UserID,
            username: newUser.Username,
            fullName: newUser.FullName,
            role: newUser.Role,
            assignedClass: newUser.AssignedClass,
            linkedStudentId: newUser.LinkedStudentID
          }
        };
      }

      case 'request_password_reset': {
        const identifier = String(payload.identifier || payload.username || '').trim().toLowerCase();
        if (!identifier) {
          return { success: false, error: 'Please enter your username, registered email, or phone number.' };
        }
        const found = sandboxFindUser(db, identifier);
        if (!found) {
          return { success: false, error: `No matching active account found for "${identifier}".` };
        }
        if (found.Status !== 'ACTIVE') {
          return { success: false, error: 'This account is inactive. Contact the school administrator.' };
        }
        const otp = String(Math.floor(100000 + Math.random() * 900000));
        db.resetOtps[found.UserID] = {
          otp,
          attempts: 0,
          expiresAt: Date.now() + 10 * 60 * 1000
        };
        const linkedStu = found.LinkedStudentID ? db.students.find((s) => s.StudentID === found.LinkedStudentID) : null;
        const targetRaw = found.Email || (found.Username.includes('@') ? found.Username : '') || linkedStu?.Email || found.Username;
        const maskedTarget = maskContactTarget(targetRaw);
        addAudit(found.Username, found.Role, 'PASSWORD_RESET_REQUEST', 'Generated 6-digit recovery code.');
        saveSandboxDB(db);
        return {
          success: true,
          username: found.Username,
          maskedTarget,
          emailSent: false,
          demoOtp: otp,
          expiresInMinutes: 10,
          message: `Verification code generated for ${maskedTarget}.`
        };
      }

      case 'confirm_password_reset': {
        const identifier = String(payload.identifier || payload.username || '').trim().toLowerCase();
        const otpInput = String(payload.otp || '').trim();
        const newPin = String(payload.newPin || payload.pin || '').trim();
        if (!identifier || !otpInput || !newPin) {
          return { success: false, error: 'Username, 6-digit verification code, and new password/PIN are required.' };
        }
        if (!/^\d{6}$/.test(otpInput)) {
          return { success: false, error: 'Please enter a valid 6-digit numeric verification code.' };
        }
        if (newPin.length < 4) {
          return { success: false, error: 'New Security PIN / Password must be at least 4 characters.' };
        }
        const found = sandboxFindUser(db, identifier);
        if (!found) {
          return { success: false, error: 'Account not found. Please request a fresh verification code.' };
        }
        const rec = db.resetOtps[found.UserID];
        if (!rec || Date.now() > rec.expiresAt) {
          delete db.resetOtps[found.UserID];
          saveSandboxDB(db);
          return { success: false, error: 'Verification code expired or not found. Please request a new code.' };
        }
        if (String(rec.otp) !== otpInput) {
          rec.attempts = (rec.attempts || 0) + 1;
          if (rec.attempts >= 5) {
            delete db.resetOtps[found.UserID];
            saveSandboxDB(db);
            return { success: false, error: 'Too many incorrect attempts. Please request a new verification code.' };
          }
          saveSandboxDB(db);
          return { success: false, error: `Incorrect verification code (${5 - rec.attempts} attempts remaining).` };
        }

        found.PIN = newPin;
        if (payload._markLocalOverride) found.localOverride = true;
        delete db.resetOtps[found.UserID];
        addAudit(found.Username, found.Role, 'PASSWORD_RESET_SUCCESS', 'Security PIN / Password reset via OTP.');
        saveSandboxDB(db);
        return {
          success: true,
          username: found.Username,
          message: 'Security PIN / Password updated! You can now sign in with your new credentials.'
        };
      }

      case 'logout':
        return { success: true };

      case 'get_bootstrap': {
        const err = requireRole([]);
        if (err) return err;
        const today = todayYMD();
        const teacherMatch = (cls, sec) => {
          if (user.role !== 'TEACHER' || !user.assignedClass || user.assignedClass === 'ALL') return true;
          return `${cls}-${sec}`.toLowerCase() === user.assignedClass.toLowerCase();
        };

        if (user.role === 'PARENT') {
          const child = db.students.find((s) => s.StudentID === user.linkedStudentId);
          const childFees = db.fees.filter((f) => f.StudentID === user.linkedStudentId).slice().reverse();
          const summary = sandboxComputeStudentTotals(child, db.fees);
          const childCls = child ? `${child.Class}-${child.Section}`.toLowerCase() : '';
          return {
            success: true,
            user,
            settings: db.settings,
            feeStructure: db.feeStructure,
            students: child ? [{ ...child, TotalPaid: summary.totalPaid, TotalDiscount: summary.totalDiscount, BalanceDue: summary.balanceDue }] : [],
            attendance: db.attendance.filter((a) => a.StudentID === user.linkedStudentId),
            fees: childFees,
            feeSummary: summary,
            exams: db.exams.filter((e) => e.StudentID === user.linkedStudentId),
            timetable: child ? db.timetable.filter((t) => t.Class === child.Class && t.Section === child.Section) : [],
            notices: db.notices.filter((n) => ['ALL', 'PARENTS', 'STUDENTS'].includes(n.TargetAudience) && (n.TargetClass === 'ALL' || n.TargetClass.toLowerCase() === childCls)).slice().reverse()
          };
        }

        if (user.role === 'TEACHER') {
          const scopedStudents = db.students.filter((s) => teacherMatch(s.Class, s.Section)).map((s) => {
            const copy = { ...s };
            delete copy.TotalAnnualFee;
            return copy;
          });
          const scopedAtt = db.attendance.filter((a) => teacherMatch(a.Class, a.Section));
          return {
            success: true,
            user,
            settings: db.settings,
            feeStructure: db.feeStructure,
            students: scopedStudents,
            attendance: scopedAtt,
            todayAttendanceSummary: summarizeAtt(scopedAtt, today),
            fees: [],
            feeSummary: null,
            exams: db.exams.filter((e) => teacherMatch(e.Class, e.Section)),
            timetable: db.timetable,
            notices: db.notices.slice().reverse()
          };
        }

        const studentsWithFees = db.students.map((s) => {
          const t = sandboxComputeStudentTotals(s, db.fees);
          return { ...s, TotalPaid: t.totalPaid, TotalDiscount: t.totalDiscount, BalanceDue: t.balanceDue };
        });
        const feeSummary = computeGlobalFees(studentsWithFees, db.fees);

        return {
          success: true,
          user,
          settings: db.settings,
          feeStructure: db.feeStructure,
          students: studentsWithFees,
          attendance: user.role === 'ACCOUNTANT' ? [] : db.attendance,
          todayAttendanceSummary: summarizeAtt(db.attendance, today),
          fees: db.fees.slice().reverse(),
          feeSummary,
          exams: user.role === 'ACCOUNTANT' ? [] : db.exams,
          timetable: db.timetable,
          notices: db.notices.slice().reverse()
        };
      }

      case 'get_users': {
        const err = requireRole(['ADMIN']);
        if (err) return err;
        return {
          success: true,
          users: db.users.map((u) => ({ ...u, PIN: '****' })),
          auditLogs: db.auditLogs.slice(-50).reverse()
        };
      }

      case 'save_user': {
        const err = requireRole(['ADMIN']);
        if (err) return err;
        const d = payload.user || payload;
        const uname = String(d.Username || '').trim().toLowerCase();
        const activeAdmins = db.users.filter((u) => u.Role === 'ADMIN' && u.Status === 'ACTIVE').length;
        const existing = db.users.find((u) => u.UserID === d.UserID);
        if (existing) {
          if (existing.Role === 'ADMIN' && existing.Status === 'ACTIVE' && (d.Role !== 'ADMIN' || d.Status !== 'ACTIVE') && activeAdmins <= 1) {
            return { success: false, error: 'Cannot deactivate or demote the last active ADMIN account.' };
          }
          existing.Username = uname;
          existing.FullName = d.FullName;
          existing.Role = d.Role;
          existing.AssignedClass = d.AssignedClass || '';
          existing.LinkedStudentID = d.LinkedStudentID || '';
          existing.Status = d.Status || 'ACTIVE';
          if (d.PIN && d.PIN !== '****') existing.PIN = d.PIN;
          addAudit(user.username, user.role, 'UPDATE_USER', `Updated ${existing.UserID}`);
        } else {
          if (db.users.some((u) => u.Username.toLowerCase() === uname)) {
            return { success: false, error: `Username "${uname}" already exists.` };
          }
          const newId = `USR-${String(db.users.length + 1).padStart(2, '0')}`;
          db.users.push({
            UserID: newId, Username: uname, FullName: d.FullName, PIN: d.PIN || '1234',
            Role: d.Role, AssignedClass: d.AssignedClass || '', LinkedStudentID: d.LinkedStudentID || '',
            Status: d.Status || 'ACTIVE', LastLogin: ''
          });
          addAudit(user.username, user.role, 'CREATE_USER', `Created ${newId}`);
        }
        saveSandboxDB(db);
        return { success: true };
      }

      case 'save_student': {
        const err = requireRole(['ADMIN']);
        if (err) return err;
        const d = payload.student || payload;
        const fsRow = db.feeStructure.find((f) => f.Class === d.Class);
        const defaultFee = fsRow ? Number(fsRow.TotalAnnualFee) : 45000;
        const existing = db.students.find((s) => s.StudentID === d.StudentID);
        if (existing) {
          Object.assign(existing, {
            AdmissionNo: d.AdmissionNo || existing.AdmissionNo,
            FullName: d.FullName,
            Class: d.Class,
            Section: d.Section || 'A',
            RollNo: Number(d.RollNo) || existing.RollNo,
            DOB: d.DOB || '',
            Gender: d.Gender || 'Male',
            ParentName: d.ParentName || '',
            Phone: d.Phone || '',
            Email: d.Email || '',
            Address: d.Address || '',
            BloodGroup: d.BloodGroup || 'O+',
            TotalAnnualFee: d.TotalAnnualFee ? Number(d.TotalAnnualFee) : existing.TotalAnnualFee
          });
          addAudit(user.username, user.role, 'UPDATE_STUDENT', `Updated ${existing.StudentID}`);
          saveSandboxDB(db);
          return { success: true, student: existing };
        }
        const maxNum = db.students.reduce((mx, s) => Math.max(mx, parseInt(s.StudentID.replace(/\D/g, ''), 10) || 1000), 1000);
        const newStu = {
          StudentID: `STU-${maxNum + 1}`,
          AdmissionNo: d.AdmissionNo || `ADM-2026-${String(db.students.length + 1).padStart(3, '0')}`,
          FullName: d.FullName,
          Class: d.Class,
          Section: d.Section || 'A',
          RollNo: Number(d.RollNo) || (db.students.length + 1),
          DOB: d.DOB || '',
          Gender: d.Gender || 'Male',
          ParentName: d.ParentName || '',
          Phone: d.Phone || '',
          Email: d.Email || '',
          Address: d.Address || '',
          BloodGroup: d.BloodGroup || 'O+',
          TotalAnnualFee: d.TotalAnnualFee ? Number(d.TotalAnnualFee) : defaultFee,
          Status: 'ACTIVE',
          CreatedAt: nowStr
        };
        db.students.push(newStu);
        addAudit(user.username, user.role, 'CREATE_STUDENT', `Admitted ${newStu.StudentID}`);
        saveSandboxDB(db);
        return { success: true, student: newStu };
      }

      case 'delete_student': {
        const err = requireRole(['ADMIN']);
        if (err) return err;
        const st = db.students.find((s) => s.StudentID === payload.studentId);
        if (!st) return { success: false, error: 'Student not found.' };
        st.Status = payload.status || 'TC_ISSUED';
        addAudit(user.username, user.role, 'DELETE_STUDENT', `Marked ${st.StudentID} as ${st.Status}`);
        saveSandboxDB(db);
        return { success: true };
      }

      case 'save_attendance': {
        const err = requireRole(['ADMIN', 'TEACHER']);
        if (err) return err;
        if (user.role === 'TEACHER' && user.assignedClass !== 'ALL' && `${payload.className}-${payload.section}`.toLowerCase() !== user.assignedClass.toLowerCase()) {
          return { success: false, error: `Unauthorized: assigned only to ${user.assignedClass}` };
        }
        (payload.records || []).forEach((r) => {
          const idx = db.attendance.findIndex((a) => a.Date === payload.date && a.StudentID === r.studentId);
          const row = {
            RecordID: `ATT-${payload.date.replace(/-/g, '')}-${r.studentId.replace('STU-', '')}`,
            Date: payload.date,
            Class: payload.className,
            Section: payload.section,
            StudentID: r.studentId,
            StudentName: r.studentName,
            Status: r.status,
            Remarks: r.remarks || '',
            MarkedBy: user.username,
            Timestamp: nowStr
          };
          if (idx >= 0) db.attendance[idx] = row;
          else db.attendance.push(row);
        });
        addAudit(user.username, user.role, 'SAVE_ATTENDANCE', `${payload.className}-${payload.section} on ${payload.date}`);
        saveSandboxDB(db);
        return { success: true, message: 'Attendance saved.' };
      }

      case 'collect_fee': {
        const err = requireRole(['ADMIN', 'ACCOUNTANT']);
        if (err) return err;
        const stu = db.students.find((s) => s.StudentID === payload.studentId);
        if (!stu) return { success: false, error: 'Student not found.' };
        const amt = Number(payload.amountPaid) || 0;
        const disc = Number(payload.discount) || 0;
        if (amt <= 0) return { success: false, error: 'Amount paid must be greater than zero.' };
        const totals = sandboxComputeStudentTotals(stu, db.fees);
        const balAfter = Math.max(0, totals.balanceDue - amt - disc);
        const nextSeq = db.fees.length + 1;
        const receipt = {
          ReceiptNo: `REC-${(payload.date || todayYMD()).slice(0, 4)}-${String(nextSeq).padStart(4, '0')}`,
          Date: payload.date || todayYMD(),
          Timestamp: nowStr,
          StudentID: stu.StudentID,
          StudentName: stu.FullName,
          ClassSection: `${stu.Class}-${stu.Section}`,
          FeeHead: payload.feeHead,
          AmountPaid: amt,
          Discount: disc,
          PaymentMode: payload.paymentMode,
          ReferenceNo: payload.referenceNo || `TXN-${nextSeq}`,
          BalanceAfter: balAfter,
          CollectedBy: user.username
        };
        db.fees.push(receipt);
        addAudit(user.username, user.role, 'COLLECT_FEE', `${receipt.ReceiptNo} (${amt})`);
        saveSandboxDB(db);
        return { success: true, receipt, balanceAfter: balAfter };
      }

      case 'save_exam_marks': {
        const err = requireRole(['ADMIN', 'TEACHER']);
        if (err) return err;
        if (user.role === 'TEACHER' && user.assignedClass !== 'ALL' && `${payload.className}-${payload.section}`.toLowerCase() !== user.assignedClass.toLowerCase()) {
          return { success: false, error: `Unauthorized: assigned only to ${user.assignedClass}` };
        }
        (payload.marks || []).forEach((m) => {
          const obt = Math.min(Number(payload.maxMarks) || 100, Math.max(0, Number(m.obtainedMarks) || 0));
          const grade = computeGrade(obt, payload.maxMarks);
          const idx = db.exams.findIndex((e) =>
            e.ExamName === payload.examName &&
            e.AcademicYear === payload.academicYear &&
            e.StudentID === m.studentId &&
            e.Subject === payload.subject
          );
          const obj = {
            MarkID: idx >= 0 ? db.exams[idx].MarkID : `MRK-${String(db.exams.length + 1).padStart(4, '0')}`,
            ExamName: payload.examName,
            AcademicYear: payload.academicYear,
            Class: payload.className,
            Section: payload.section,
            StudentID: m.studentId,
            StudentName: m.studentName,
            Subject: payload.subject,
            MaxMarks: Number(payload.maxMarks) || 100,
            ObtainedMarks: obt,
            Grade: grade,
            Remarks: m.remarks || '',
            UpdatedBy: user.username
          };
          if (idx >= 0) db.exams[idx] = obj;
          else db.exams.push(obj);
        });
        addAudit(user.username, user.role, 'SAVE_EXAM_MARKS', `${payload.examName} / ${payload.subject}`);
        saveSandboxDB(db);
        return { success: true, message: 'Marks saved.' };
      }

      case 'save_timetable': {
        const err = requireRole(['ADMIN']);
        if (err) return err;
        const d = payload.slot || payload;
        const times = ['08:30 - 09:15', '09:15 - 10:00', '10:15 - 11:00', '11:00 - 11:45', '12:15 - 13:00', '13:00 - 13:45'];
        const pNo = Number(d.PeriodNo) || 1;
        const idx = db.timetable.findIndex((t) =>
          (d.SlotID && t.SlotID === d.SlotID) ||
          (t.Class === d.Class && t.Section === d.Section && t.DayOfWeek === d.DayOfWeek && Number(t.PeriodNo) === pNo)
        );
        const obj = {
          SlotID: idx >= 0 ? db.timetable[idx].SlotID : `TT-${String(db.timetable.length + 1).padStart(3, '0')}`,
          Class: d.Class, Section: d.Section, DayOfWeek: d.DayOfWeek, PeriodNo: pNo,
          TimeSlot: times[pNo - 1] || '08:30 - 09:15',
          Subject: d.Subject, TeacherUsername: d.TeacherUsername || '', TeacherName: d.TeacherName || '', RoomNo: d.RoomNo || ''
        };
        if (idx >= 0) db.timetable[idx] = obj;
        else db.timetable.push(obj);
        addAudit(user.username, user.role, 'SAVE_TIMETABLE', `${obj.Class}-${obj.Section} ${obj.DayOfWeek} P${pNo}`);
        saveSandboxDB(db);
        return { success: true, slot: obj };
      }

      case 'delete_timetable_slot': {
        const err = requireRole(['ADMIN']);
        if (err) return err;
        db.timetable = db.timetable.filter((t) => t.SlotID !== payload.slotId);
        addAudit(user.username, user.role, 'DELETE_TIMETABLE', payload.slotId);
        saveSandboxDB(db);
        return { success: true };
      }

      case 'save_notice': {
        const err = requireRole(['ADMIN', 'TEACHER']);
        if (err) return err;
        const d = payload.notice || payload;
        let tClass = d.TargetClass || 'ALL';
        if (user.role === 'TEACHER' && user.assignedClass && user.assignedClass !== 'ALL') {
          tClass = user.assignedClass;
        }
        const nObj = {
          NoticeID: `NTC-${String(db.notices.length + 1).padStart(3, '0')}`,
          Date: todayYMD(),
          Title: d.Title,
          Message: d.Message,
          TargetAudience: d.TargetAudience || 'ALL',
          TargetClass: tClass,
          PostedBy: user.fullName,
          Priority: d.Priority || 'NORMAL'
        };
        db.notices.push(nObj);
        addAudit(user.username, user.role, 'POST_NOTICE', nObj.Title);
        saveSandboxDB(db);
        return { success: true, notice: nObj };
      }

      case 'delete_notice': {
        const err = requireRole(['ADMIN', 'TEACHER']);
        if (err) return err;
        const target = db.notices.find((n) => n.NoticeID === payload.noticeId);
        if (!target) return { success: false, error: 'Notice not found.' };
        if (user.role === 'TEACHER' && target.PostedBy !== user.fullName) {
          return { success: false, error: 'Unauthorized: Teachers can only delete notices they posted.' };
        }
        db.notices = db.notices.filter((n) => n.NoticeID !== payload.noticeId);
        addAudit(user.username, user.role, 'DELETE_NOTICE', payload.noticeId);
        saveSandboxDB(db);
        return { success: true };
      }

      case 'save_settings': {
        const err = requireRole(['ADMIN']);
        if (err) return err;
        Object.assign(db.settings, payload.settings || {});
        addAudit(user.username, user.role, 'UPDATE_SETTINGS', 'Updated school identity.');
        saveSandboxDB(db);
        return { success: true, settings: db.settings };
      }

      case 'save_fee_structure': {
        const err = requireRole(['ADMIN']);
        if (err) return err;
        db.feeStructure = (payload.feeStructure || []).map((r) => ({
          ...r,
          TotalAnnualFee: (Number(r.TuitionFee) || 0) + (Number(r.ExamFee) || 0) + (Number(r.TransportFee) || 0) + (Number(r.LabFee) || 0)
        }));
        addAudit(user.username, user.role, 'UPDATE_FEE_STRUCTURE', 'Updated fee structure.');
        saveSandboxDB(db);
        return { success: true, feeStructure: db.feeStructure };
      }

      case 'promote_class': {
        if (user.role !== 'ADMIN') return { success: false, error: 'Unauthorized: ADMIN only.' };
        const fromClass = String(payload.fromClass || '').trim();
        const fromSection = String(payload.fromSection || 'ALL').trim().toUpperCase();
        const toClass = String(payload.toClass || '').trim();
        const toSection = String(payload.toSection || 'KEEP').trim().toUpperCase();
        const isGrad = toClass.toUpperCase() === 'GRADUATED';
        const feeObj = db.feeStructure.find((f) => f.Class.toLowerCase() === toClass.toLowerCase());
        let promoted = 0;
        db.students.forEach((st) => {
          if (st.Status !== 'ACTIVE') return;
          if (st.Class.toLowerCase() !== fromClass.toLowerCase()) return;
          if (fromSection !== 'ALL' && String(st.Section).toUpperCase() !== fromSection) return;
          if (isGrad) {
            st.Status = 'GRADUATED';
          } else {
            st.Class = toClass;
            if (toSection && toSection !== 'KEEP') st.Section = toSection;
            if (payload.updateFees !== false && feeObj) st.TotalAnnualFee = feeObj.TotalAnnualFee;
          }
          promoted++;
        });
        if (promoted === 0) return { success: false, error: 'No active students matched the selected class/section.' };
        addAudit(user.username, user.role, 'PROMOTE_CLASS', `Promoted ${promoted} student(s): ${fromClass} -> ${toClass}`);
        saveSandboxDB(db);
        return {
          success: true,
          promotedCount: promoted,
          archivedCount: promoted,
          message: `${promoted} student(s) ${isGrad ? 'graduated' : 'promoted to ' + toClass} (local sandbox).`
        };
      }

      case 'migrate_pin_hashes': {
        if (user.role !== 'ADMIN') return { success: false, error: 'Unauthorized: ADMIN only.' };
        return {
          success: true,
          upgradedCount: 0,
          message: 'Salted SHA-256 migration runs on the live Google Apps Script backend.'
        };
      }

      default:
        return { success: false, error: 'Unsupported action: ' + action };
    }
  }

  function summarizeAtt(records, dateStr) {
    const out = { date: dateStr, PRESENT: 0, ABSENT: 0, LATE: 0, HALF_DAY: 0, total: 0 };
    records.forEach((r) => {
      if (r.Date === dateStr) {
        if (out[r.Status] !== undefined) out[r.Status]++;
        out.total++;
      }
    });
    return out;
  }

  function computeGlobalFees(studentsWithTotals, fees) {
    let totalExpected = 0, totalCollected = 0, totalDiscount = 0, totalPending = 0, todayCollected = 0;
    const today = todayYMD();
    studentsWithTotals.forEach((s) => {
      if (s.Status === 'ACTIVE') {
        totalExpected += Number(s.TotalAnnualFee) || 0;
        totalCollected += Number(s.TotalPaid) || 0;
        totalDiscount += Number(s.TotalDiscount) || 0;
        totalPending += Number(s.BalanceDue) || 0;
      }
    });
    fees.forEach((f) => {
      if (f.Date === today) todayCollected += Number(f.AmountPaid) || 0;
    });
    return { totalExpected, totalCollected, totalDiscount, totalPending, todayCollected };
  }

  /* ========================================================================
   * API Transport, Request Deduplication, Telemetry & Offline Queue Engine
   * ======================================================================== */
  const PUBLIC_AUTH_ACTIONS = new Set(['login', 'register', 'signup', 'request_password_reset', 'confirm_password_reset', 'ping', 'health', 'setup']);
  const API_TIMEOUT_MS = 18000;
  const inFlightRequests = new Map();
  let activeSyncCount = 0;
  let lastLatency = { totalMs: null, serverMs: null, cacheHit: false, notModified: false, syncVersion: null };
  let deferredInstallPrompt = null;

  function beginSyncBar() {
    activeSyncCount++;
    const bar = $('top-sync-progress');
    if (bar) bar.classList.add('is-active');
  }

  function endSyncBar() {
    activeSyncCount = Math.max(0, activeSyncCount - 1);
    if (activeSyncCount === 0) {
      const bar = $('top-sync-progress');
      if (bar) bar.classList.remove('is-active');
    }
  }

  function updateLatencyBadge(totalMs, serverMs, meta = {}) {
    lastLatency = {
      totalMs: typeof totalMs === 'number' ? Math.round(totalMs) : lastLatency.totalMs,
      serverMs: typeof serverMs === 'number' ? Math.round(serverMs) : lastLatency.serverMs,
      cacheHit: Boolean(meta.cacheHit),
      notModified: Boolean(meta.notModified),
      syncVersion: meta.syncVersion !== undefined ? meta.syncVersion : lastLatency.syncVersion
    };
    const badge = $('latency-badge');
    const textEl = $('latency-badge-text');
    if (!badge || !textEl) return;

    const displayMs = lastLatency.serverMs !== null ? lastLatency.serverMs : lastLatency.totalMs;
    if (displayMs === null) {
      badge.hidden = true;
      return;
    }

    badge.hidden = false;
    const tag = lastLatency.notModified ? '304' : (lastLatency.cacheHit ? 'cache' : '');
    textEl.textContent = tag ? `${displayMs}ms · ${tag}` : `${displayMs}ms`;
    const parts = [];
    if (lastLatency.totalMs !== null) parts.push(`Total: ${lastLatency.totalMs}ms`);
    if (lastLatency.serverMs !== null) parts.push(`Server: ${lastLatency.serverMs}ms`);
    if (lastLatency.syncVersion !== null) parts.push(`Sync v${lastLatency.syncVersion}`);
    if (lastLatency.notModified) parts.push('Unchanged (ETag match)');
    else if (lastLatency.cacheHit) parts.push('Served from server cache');
    badge.title = parts.join(' | ');
  }

  function getCachedSyncVersion() {
    return localStorage.getItem(STORAGE_KEYS.SYNC_VERSION) || '';
  }

  function setCachedSyncVersion(ver) {
    if (ver !== undefined && ver !== null && String(ver) !== '') {
      localStorage.setItem(STORAGE_KEYS.SYNC_VERSION, String(ver));
    }
  }

  function fireHealthWarmupPing() {
    if (!state.gasUrl || !navigator.onLine) return;
    const sep = state.gasUrl.includes('?') ? '&' : '?';
    const url = `${state.gasUrl}${sep}action=health`;
    const t0 = performance.now();
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), API_TIMEOUT_MS);
    fetch(url, { method: 'GET', redirect: 'follow', signal: ctrl.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.success) {
          const totalMs = performance.now() - t0;
          updateLatencyBadge(totalMs, data.latencyMs, { syncVersion: data.syncVersion });
          if (data.schoolName && $('auth-school-name')) {
            $('auth-school-name').textContent = data.schoolName;
          }
          if (data.session && $('auth-showcase-session')) {
            $('auth-showcase-session').textContent = `Academic Session ${data.session}`;
          }
        }
      })
      .catch(() => {})
      .finally(() => clearTimeout(timer));
  }

  async function apiCall(action, payload = {}, options = {}) {
    const { queueIfOffline = false, silent = false, dedupe = true } = options;

    // Route directly to Local Sandbox if GAS URL is cleared OR session was issued by Sandbox fallback
    if (!state.gasUrl || (state.token && String(state.token).startsWith('SANDBOX-') && !PUBLIC_AUTH_ACTIONS.has(action))) {
      const t0 = performance.now();
      const sbRes = executeSandboxAction(action, payload);
      const elapsed = performance.now() - t0;
      if (sbRes && typeof sbRes === 'object') {
        sbRes.latencyMs = Math.round(elapsed);
        updateLatencyBadge(elapsed, elapsed, { syncVersion: getCachedSyncVersion() || 1 });
      }
      return sbRes;
    }

    if (!navigator.onLine && queueIfOffline) {
      enqueueOfflineAction(action, payload);
      return { success: true, queued: true, message: 'Saved offline — queued for automatic sync.' };
    }

    const requestBody = JSON.stringify({ action, token: state.token, ...payload });
    const dedupeKey = dedupe ? `${action}:${requestBody}` : '';
    if (dedupeKey && inFlightRequests.has(dedupeKey)) {
      return inFlightRequests.get(dedupeKey);
    }

    const runFetch = async () => {
      const t0 = performance.now();
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), API_TIMEOUT_MS);
      if (!silent) beginSyncBar();
      try {
        const res = await fetch(state.gasUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: requestBody,
          redirect: 'follow',
          signal: ctrl.signal
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = await res.json();
        const totalMs = performance.now() - t0;

        if (data && typeof data === 'object') {
          if (data.syncVersion !== undefined) {
            setCachedSyncVersion(data.syncVersion);
          }
          updateLatencyBadge(totalMs, data.latencyMs, {
            cacheHit: data.cacheHit,
            notModified: data.notModified,
            syncVersion: data.syncVersion
          });
        }

        // Progressive fallback if deployed GAS script hasn't been re-deployed with new auth actions yet
        if (data && !data.success && /Unknown API action/i.test(data.error || '') &&
            ['register', 'signup', 'request_password_reset', 'confirm_password_reset'].includes(action)) {
          const localRes = executeSandboxAction(action, { ...payload, _markLocalOverride: true });
          if (localRes && localRes.success) localRes.localFallback = true;
          return localRes;
        }

        // If GAS login fails for an account that was registered or reset locally prior to GAS redeployment, verify locally
        if (action === 'login' && data && !data.success) {
          const db = getSandboxDB();
          const candidate = sandboxFindUser(db, payload.username);
          if (candidate && candidate.localOverride) {
            const localLogin = executeSandboxAction('login', payload);
            if (localLogin && localLogin.success) return localLogin;
          }
        }

        if (data && !data.success && /unauthorized/i.test(data.error || '') && !PUBLIC_AUTH_ACTIONS.has(action)) {
          showToast('Session expired or unauthorized. Please sign in again.', 'error');
          forceLogoutLocal();
        }
        return data;
      } catch (err) {
        const isAbort = err && err.name === 'AbortError';
        if (queueIfOffline) {
          enqueueOfflineAction(action, payload);
          return {
            success: true,
            queued: true,
            message: isAbort ? 'Request timed out — queued for sync.' : 'Network unavailable — queued for sync.'
          };
        }
        return {
          success: false,
          error: isAbort ? 'Request timed out after 18s. Please retry.' : (err.message || 'Network request failed.')
        };
      } finally {
        clearTimeout(timer);
        if (!silent) endSyncBar();
        if (dedupeKey) inFlightRequests.delete(dedupeKey);
      }
    };

    const promise = runFetch();
    if (dedupeKey) inFlightRequests.set(dedupeKey, promise);
    return promise;
  }

  function currentQueueUsername() {
    return (state.user && state.user.username) ? String(state.user.username).toLowerCase() : 'anonymous';
  }

  function getUserOfflineQueue() {
    const uname = currentQueueUsername();
    return state.offlineQueue.filter((item) => !item.username || item.username === uname);
  }

  function enqueueOfflineAction(action, payload) {
    state.offlineQueue.push({
      id: 'Q-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      username: currentQueueUsername(),
      action,
      payload,
      createdAt: new Date().toISOString()
    });
    localStorage.setItem(STORAGE_KEYS.OFFLINE_QUEUE, JSON.stringify(state.offlineQueue));
    updateSyncIndicators();
  }

  async function flushOfflineQueue() {
    const userItems = getUserOfflineQueue();
    if (userItems.length === 0) {
      showToast('Offline sync queue is empty.', 'info');
      return;
    }
    if (!navigator.onLine && state.gasUrl) {
      showToast('You are currently offline. Connect to internet to sync.', 'error');
      return;
    }
    const uname = currentQueueUsername();
    const otherUsersItems = state.offlineQueue.filter((item) => item.username && item.username !== uname);
    const remaining = [];
    let syncedCount = 0;
    for (const item of userItems) {
      const res = await apiCall(item.action, item.payload, { queueIfOffline: false, dedupe: false });
      if (res && res.success) {
        syncedCount++;
      } else {
        remaining.push(item);
      }
    }
    state.offlineQueue = [...otherUsersItems, ...remaining];
    localStorage.setItem(STORAGE_KEYS.OFFLINE_QUEUE, JSON.stringify(state.offlineQueue));
    updateSyncIndicators();
    if (syncedCount > 0) {
      showToast(`Synced ${syncedCount} offline item(s) successfully.`, 'success');
      await refreshBootstrap({ force: true });
    }
    if (remaining.length > 0) {
      showToast(`${remaining.length} item(s) could not sync yet.`, 'error');
    }
  }

  function updateSyncIndicators() {
    const count = getUserOfflineQueue().length;
    const pill = $('offline-queue-pill');
    const countEl = $('offline-queue-count');
    const promoSub = $('promo-sync-sub');
    const promoTitle = $('promo-status-text');
    const badge = $('settings-conn-badge');

    if (badge) {
      badge.textContent = state.gasUrl ? 'Sheets Live' : 'Local Mode';
      badge.classList.toggle('is-live', Boolean(state.gasUrl));
    }
    if (pill && countEl) {
      pill.hidden = count === 0;
      countEl.textContent = String(count);
    }
    if (promoTitle) {
      promoTitle.textContent = state.settings.session || '2026-27';
    }
    if (promoSub) {
      if (count > 0) {
        promoSub.textContent = `${count} pending sync`;
      } else {
        promoSub.textContent = state.gasUrl ? 'Synced' : 'Local mode';
      }
    }
  }

  /* ========================================================================
   * Authentication & Local-First SWR Bootstrap Lifecycle
   * ======================================================================== */
  async function checkInitialState() {
    updateSyncIndicators();

    if (state.token && state.user) {
      // SWR: Render cached localStorage data instantly (<10ms) before network revalidation
      const cached = safeJsonParse(localStorage.getItem(STORAGE_KEYS.BOOTSTRAP_CACHE), null);
      if (cached && cached.user && cached.user.username === state.user.username) {
        applyBootstrapData(cached);
        showAuthenticatedApp();
        // Silently revalidate in background with ETag-style knownVersion check
        refreshBootstrap({ silent: false }).then((changed) => {
          if (changed === 'updated') {
            showAuthenticatedApp();
          }
        });
        return;
      }
      const res = await refreshBootstrap({ force: true });
      if (res) {
        showAuthenticatedApp();
      } else {
        forceLogoutLocal();
      }
    } else {
      $('auth-view').hidden = false;
      $('app-shell').hidden = true;
    }
  }

  async function refreshBootstrap(options = {}) {
    const { force = false, silent = false } = options;
    const knownVersion = force ? '' : getCachedSyncVersion();
    const res = await apiCall('get_bootstrap', { knownVersion, force }, { silent });
    if (!res || !res.success) {
      return false;
    }
    if (res.notModified) {
      return 'notModified';
    }
    applyBootstrapData(res);
    if (res.syncVersion !== undefined) {
      setCachedSyncVersion(res.syncVersion);
    }
    localStorage.setItem(STORAGE_KEYS.BOOTSTRAP_CACHE, JSON.stringify(res));
    return 'updated';
  }

  function applyBootstrapData(data) {
    if (data.user) state.user = data.user;
    state.settings = data.settings || {};
    state.feeStructure = data.feeStructure || [];
    state.students = data.students || [];
    state.attendance = data.attendance || [];
    state.todayAttendanceSummary = data.todayAttendanceSummary || null;
    state.fees = data.fees || [];
    state.feeSummary = data.feeSummary || null;
    state.exams = data.exams || [];
    state.timetable = data.timetable || [];
    state.notices = data.notices || [];
  }

  function showAuthenticatedApp() {
    $('auth-view').hidden = true;
    $('app-shell').hidden = false;

    const u = state.user;
    $('header-user-name').textContent = u.fullName.split(' (')[0];
    $('header-user-role').textContent = u.role;
    $('header-avatar').textContent = initials(u.fullName);
    if ($('sidebar-user-avatar')) $('sidebar-user-avatar').textContent = initials(u.fullName);
    if ($('sidebar-user-name')) $('sidebar-user-name').textContent = u.fullName.split(' (')[0];
    $('popover-fullname').textContent = u.fullName;
    $('popover-scope').textContent = `Role: ${u.role} • Scope: ${u.linkedStudentId || u.assignedClass || 'ALL'}`;

    const shortBrand = (state.settings.school_name || 'School ERP').split(' ').slice(0, 2).join(' ');
    $('sidebar-brand-name').textContent = shortBrand.length > 14 ? 'School ERP' : shortBrand;

    buildNavigationMenus();
    populateClassDropdowns();
    updateSyncIndicators();

    if (!canAccessView(u.role, state.currentView)) {
      state.currentView = 'dashboard';
    }
    navigateTo(state.currentView);
  }

  function persistAuthSession(token, userObj, rememberMe = true) {
    state.token = token;
    state.user = userObj;
    if (rememberMe) {
      localStorage.setItem(STORAGE_KEYS.TOKEN, token);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userObj));
      sessionStorage.removeItem(STORAGE_KEYS.TOKEN);
      sessionStorage.removeItem(STORAGE_KEYS.USER);
    } else {
      sessionStorage.setItem(STORAGE_KEYS.TOKEN, token);
      sessionStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userObj));
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER);
    }
  }

  function forceLogoutLocal() {
    state.token = '';
    state.user = null;
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.BOOTSTRAP_CACHE);
    localStorage.removeItem(STORAGE_KEYS.SYNC_VERSION);
    sessionStorage.removeItem(STORAGE_KEYS.TOKEN);
    sessionStorage.removeItem(STORAGE_KEYS.USER);
    $('app-shell').hidden = true;
    $('auth-view').hidden = false;
  }

  async function handleLogout() {
    await apiCall('logout');
    forceLogoutLocal();
    showToast('Signed out successfully.', 'info');
  }

  /* ========================================================================
   * Navigation & Mobile Drawer
   * ======================================================================== */
  function buildNavigationMenus() {
    const items = ROLE_NAV[state.user.role] || [];
    const noticesCount = state.notices.length;
    const dueStudentsCount = state.students.filter((s) => Number(s.BalanceDue) > 0).length;

    const getNavBadge = (id) => {
      if (id === 'notices' && noticesCount > 0) {
        return `<span class="nav-count-badge is-lime">${noticesCount}</span>`;
      }
      if (id === 'fees' && dueStudentsCount > 0 && state.user.role !== 'PARENT') {
        return `<span class="nav-count-badge is-amber">${dueStudentsCount}</span>`;
      }
      return '';
    };

    const renderItems = (ulEl) => {
      if (!ulEl) return;
      let lastGroup = '';
      const html = items.map((item) => {
        let groupHeading = '';
        if (item.group && item.group !== lastGroup) {
          lastGroup = item.group;
          groupHeading = `<li class="nav-group-label" role="presentation">${esc(item.group)}</li>`;
        }
        return `${groupHeading}
          <li>
            <button type="button" class="nav-item-btn ${state.currentView === item.id ? 'is-active' : ''}" data-nav="${esc(item.id)}" title="${esc(item.label)}">
              <span class="nav-icon-pill" aria-hidden="true">${NAV_ICONS[item.icon] || ''}</span>
              <span class="nav-label-text">${esc(item.label)}</span>
              ${getNavBadge(item.id)}
            </button>
          </li>
        `;
      }).join('');
      setHtml(ulEl, html);
    };
    renderItems($('desktop-nav-list'));
    renderItems($('mobile-nav-list'));

    // Thumb-friendly floating bottom nav bar (<= 5 primary destinations)
    const bottomBar = $('mobile-bottom-nav');
    if (bottomBar) {
      const bottomItems = items.slice(0, 5);
      const bottomHtml = bottomItems.map((item) => {
        const shortLabel = item.label.split(' ')[0];
        return `<button type="button" class="bottom-nav-btn ${state.currentView === item.id ? 'is-active' : ''}" data-nav="${esc(item.id)}" aria-label="${esc(item.label)}">
          <span class="bottom-nav-icon" aria-hidden="true">${NAV_ICONS[item.icon] || ''}</span>
          <span class="bottom-nav-label">${esc(shortLabel)}</span>
        </button>`;
      }).join('');
      setHtml(bottomBar, bottomHtml);
    }
  }

  function navigateTo(viewId) {
    if (!state.user || !canAccessView(state.user.role, viewId)) {
      showToast('Access denied for your role.', 'error');
      viewId = 'dashboard';
    }
    state.currentView = viewId;

    document.querySelectorAll('.view-section').forEach((sec) => {
      sec.hidden = sec.id !== `view-${viewId}`;
    });
    document.querySelectorAll('.nav-item-btn, .bottom-nav-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.nav === viewId);
    });

    renderCurrentView();
  }

  function renderCurrentView() {
    switch (state.currentView) {
      case 'dashboard': renderDashboard(); break;
      case 'students': renderStudentsView(); break;
      case 'attendance': renderAttendanceView(); break;
      case 'fees': renderFeesView(); break;
      case 'exams': renderExamsView(); break;
      case 'timetable': renderTimetableView(); break;
      case 'notices': renderNoticesView(); break;
      case 'users': renderUsersView(); break;
      case 'settings': renderSettingsView(); break;
    }
  }

  function populateClassDropdowns() {
    const classes = state.feeStructure.length
      ? state.feeStructure.map((f) => f.Class)
      : ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'];
    const stuClasses = [...new Set(state.students.map((s) => s.Class))];
    const activeClasses = stuClasses.length ? stuClasses : ['Class 10', 'Class 9', 'Class 8'];

    const fillSelect = (sel, opts, includeAllLabel) => {
      if (!sel) return;
      const cur = sel.value;
      let html = includeAllLabel ? `<option value="">${esc(includeAllLabel)}</option>` : '';
      html += opts.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
      setHtml(sel, html);
      if (cur && opts.includes(cur)) sel.value = cur;
    };

    fillSelect($('students-filter-class'), activeClasses, 'All Classes');
    fillSelect($('att-class'), activeClasses);
    fillSelect($('exam-class-select'), activeClasses);
    fillSelect($('tt-class-select'), ['Class 10', 'Class 9', 'Class 8']);
    fillSelect($('stu-class'), classes);
    fillSelect($('tt-form-class'), classes);

    if (state.user && state.user.role === 'TEACHER' && state.user.assignedClass && state.user.assignedClass !== 'ALL') {
      const [cls, sec] = state.user.assignedClass.split('-');
      if (cls) {
        if ($('att-class')) { $('att-class').value = cls; $('att-class').disabled = true; }
        if ($('exam-class-select')) { $('exam-class-select').value = cls; $('exam-class-select').disabled = true; }
      }
      if (sec) {
        if ($('att-section')) { $('att-section').value = sec; $('att-section').disabled = true; }
        if ($('exam-section-select')) { $('exam-section-select').value = sec; $('exam-section-select').disabled = true; }
      }
    } else {
      ['att-class', 'att-section', 'exam-class-select', 'exam-section-select'].forEach((id) => {
        if ($(id)) $(id).disabled = false;
      });
    }
  }

  /* ========================================================================
   * VIEW 1: Executive Dashboard (Pixel-faithful Bento Grid)
   * ======================================================================== */
  function renderDashboard() {
    const role = state.user.role;
    const school = state.settings.school_name || "St. Xavier's International Academy";
    const session = state.settings.session || '2026-27';

    if (role === 'PARENT') {
      const child = state.students[0];
      $('dash-welcome-sub').textContent = child
        ? `Parent Portal for ${child.FullName} (${child.Class}-${child.Section}, Roll #${child.RollNo}) • ${school}`
        : `Parent Portal • ${school}`;
    } else {
      $('dash-welcome-sub').textContent = `${school} — Academic Session ${session}.`;
    }

    // Quick Actions
    const qaHtml = [];
    if (role === 'ADMIN') {
      qaHtml.push('<button type="button" class="btn btn-soft btn-sm" data-action="quick-admit">+ Admit Student</button>');
      qaHtml.push('<button type="button" class="btn btn-primary btn-sm" data-action="quick-fee">+ Collect Fee</button>');
    } else if (role === 'TEACHER') {
      qaHtml.push('<button type="button" class="btn btn-soft btn-sm" data-nav="attendance">Mark Attendance</button>');
      qaHtml.push('<button type="button" class="btn btn-primary btn-sm" data-nav="exams">Enter Marks</button>');
    } else if (role === 'ACCOUNTANT') {
      qaHtml.push('<button type="button" class="btn btn-primary btn-sm" data-action="quick-fee">+ Collect Fee</button>');
    }
    setHtml($('dash-quick-actions'), qaHtml.join(''));

    // 3 Pastel KPI Cards
    renderDashboardKPIs();

    // Class Routine Subcards
    renderDashboardRoutine();

    // Star Students Table
    renderStarStudents();

    // Notifications Feed
    renderDashboardNotices();

    // Right Column: Fee Heads / Subject Breakdown
    renderDashboardBreakdown();

    // Right Column: Attendance SVG Donut
    renderDashboardDonut();

    // Total Exams & Promo Card
    renderDashboardExamAndPromo();

    // Best Performers Horizontal Bars
    renderBestPerformers();
  }

  function renderDashboardKPIs() {
    const role = state.user.role;
    const activeStudents = state.students.filter((s) => s.Status === 'ACTIVE').length;
    const todayAtt = state.todayAttendanceSummary || summarizeAtt(state.attendance, todayYMD());
    const presentPct = todayAtt.total ? Math.round(((todayAtt.PRESENT + todayAtt.LATE) / todayAtt.total) * 100) : 94;

    const iconCap = '<svg viewBox="0 0 44 44" fill="none"><path d="M22 8L6 16l16 8 16-8-16-8z" stroke="#7C3AED" stroke-width="2.3" stroke-linejoin="round"/><path d="M12 19v8c0 3 4.5 5 10 5s10-2 10-5v-8" stroke="#7C3AED" stroke-width="2.3"/><path d="M36 17v9" stroke="#7C3AED" stroke-width="2.3" stroke-linecap="round"/></svg>';
    const iconTeacher = '<svg viewBox="0 0 44 44" fill="none"><circle cx="22" cy="14" r="6" fill="#60A5FA"/><path d="M10 35c0-6 5.4-10 12-10s12 4 12 10" fill="#3B82F6"/><path d="M22 25l-2 7 2 3 2-3-2-7z" fill="#EFF6FF"/></svg>';
    const iconAward = '<svg viewBox="0 0 44 44" fill="none"><circle cx="22" cy="17" r="8" stroke="#F97316" stroke-width="2.4"/><path d="M17 24l-2 11 7-4 7 4-2-11" stroke="#F97316" stroke-width="2.4" stroke-linejoin="round"/></svg>';

    let cards = [];
    if (role === 'PARENT') {
      const child = state.students[0];
      const totalAtt = state.attendance.length;
      const pres = state.attendance.filter((a) => a.Status === 'PRESENT' || a.Status === 'LATE').length;
      const childPct = totalAtt ? Math.round((pres / totalAtt) * 100) : 100;
      const avgMarks = state.exams.length
        ? Math.round(state.exams.reduce((s, e) => s + (Number(e.ObtainedMarks) / (Number(e.MaxMarks) || 100)) * 100, 0) / state.exams.length)
        : 0;
      const due = state.feeSummary ? state.feeSummary.balanceDue : 0;

      cards = [
        { cls: 'kpi-lavender', label: 'Attendance Rate', val: `${childPct}%`, sub: `${pres}/${totalAtt} school days`, icon: iconCap },
        { cls: 'kpi-sky', label: 'Fee Balance Due', val: formatMoney(due), sub: child ? `${child.Class}-${child.Section}` : '', icon: iconTeacher },
        { cls: 'kpi-peach', label: 'Exam Average', val: `${avgMarks}%`, sub: `${state.exams.length} subject evaluations`, icon: iconAward }
      ];
    } else if (role === 'TEACHER') {
      cards = [
        { cls: 'kpi-lavender', label: 'Assigned Students', val: String(activeStudents), sub: state.user.assignedClass || 'All Classes', icon: iconCap },
        { cls: 'kpi-sky', label: "Today's Attendance", val: `${presentPct}%`, sub: `${todayAtt.PRESENT} present today`, icon: iconTeacher },
        { cls: 'kpi-peach', label: 'Exam Evaluations', val: String(state.exams.length), sub: 'Mid-Term 2026', icon: iconAward }
      ];
    } else if (role === 'ACCOUNTANT') {
      const fs = state.feeSummary || { totalCollected: 0, totalPending: 0, todayCollected: 0 };
      cards = [
        { cls: 'kpi-lavender', label: 'Active Students', val: String(activeStudents), sub: 'Fee Ledger Enrolled', icon: iconCap },
        { cls: 'kpi-sky', label: 'Total Collected', val: formatMoney(fs.totalCollected), sub: `Today: ${formatMoney(fs.todayCollected)}`, icon: iconTeacher },
        { cls: 'kpi-peach', label: 'Pending Dues', val: formatMoney(fs.totalPending), sub: `${state.fees.length} receipts issued`, icon: iconAward }
      ];
    } else {
      const fs = state.feeSummary || { totalCollected: 0, totalPending: 0 };
      cards = [
        { cls: 'kpi-lavender', label: 'Students', val: String(activeStudents), sub: 'Active enrolled', icon: iconCap },
        { cls: 'kpi-sky', label: 'Attendance Today', val: `${presentPct}%`, sub: `${todayAtt.PRESENT} present / ${todayAtt.total} marked`, icon: iconTeacher },
        { cls: 'kpi-peach', label: 'Fee Collected', val: formatMoney(fs.totalCollected), sub: `Pending: ${formatMoney(fs.totalPending)}`, icon: iconAward }
      ];
    }

    const html = cards.map((c) => `
      <div class="kpi-card ${c.cls}">
        <div>
          <span class="kpi-label">${esc(c.label)}</span>
          <p class="kpi-value">${esc(c.val)}</p>
          <span class="kpi-sub">${esc(c.sub)}</span>
        </div>
        <div class="kpi-icon-box" aria-hidden="true">${c.icon}</div>
      </div>
    `).join('');
    setHtml($('dash-kpi-row'), html);
  }

  function renderDashboardRoutine() {
    const day = $('dash-routine-day')?.value || 'Monday';
    const cls = $('dash-routine-class')?.value || 'Class 10';
    const sec = $('dash-routine-section')?.value || 'A';

    const slots = state.timetable.filter((t) =>
      t.DayOfWeek === day && t.Class === cls && t.Section === sec
    ).sort((a, b) => Number(a.PeriodNo) - Number(b.PeriodNo));

    const morning = slots.slice(0, 3);
    const afternoon = slots.slice(3, 6);

    const morningText = morning.length
      ? morning.map((s) => `${s.Subject} (${s.TimeSlot.split(' - ')[0]})`).join(' • ')
      : `No morning slots for ${cls}-${sec}`;
    const afternoonText = afternoon.length
      ? afternoon.map((s) => `${s.Subject} (${s.TimeSlot.split(' - ')[0]})`).join(' • ')
      : `No afternoon slots for ${cls}-${sec}`;

    const html = `
      <div class="routine-mini-card">
        <div class="routine-mini-top">
          <div class="routine-square-icon is-sky" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/></svg>
          </div>
          <button type="button" class="dots-btn" data-nav="timetable" aria-label="Open morning schedule">•••</button>
        </div>
        <h3 class="routine-mini-title">${esc(day)} • Morning</h3>
        <div class="routine-progress-track"><div class="routine-progress-fill is-cyan"></div></div>
        <p class="routine-mini-caption">${esc(morningText)}</p>
        <button type="button" class="btn btn-primary btn-sm btn-full" data-nav="timetable">View routine</button>
      </div>

      <div class="routine-mini-card">
        <div class="routine-mini-top">
          <div class="routine-square-icon is-amber" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/></svg>
          </div>
          <button type="button" class="dots-btn" data-nav="timetable" aria-label="Open afternoon schedule">•••</button>
        </div>
        <h3 class="routine-mini-title">${esc(day)} • Afternoon</h3>
        <div class="routine-progress-track"><div class="routine-progress-fill is-amber"></div></div>
        <p class="routine-mini-caption">${esc(afternoonText)}</p>
        <button type="button" class="btn btn-dark btn-sm btn-full" data-action="print-timetable">Download routine (pdf)</button>
      </div>
    `;
    setHtml($('dash-routine-cards'), html);
  }

  function renderStarStudents() {
    const tbody = $('dash-star-tbody');
    if (!tbody) return;

    // Aggregate exam totals per student; fallback to top students if Accountant has no exams array
    let rows = [];
    if (state.exams.length > 0) {
      const byStu = {};
      state.exams.forEach((e) => {
        if (!byStu[e.StudentID]) {
          byStu[e.StudentID] = { id: e.StudentID, name: e.StudentName, obt: 0, max: 0 };
        }
        byStu[e.StudentID].obt += Number(e.ObtainedMarks) || 0;
        byStu[e.StudentID].max += Number(e.MaxMarks) || 100;
      });
      rows = Object.values(byStu)
        .map((r) => ({ ...r, pct: r.max ? Math.round((r.obt / r.max) * 100) : 0 }))
        .sort((a, b) => b.pct - a.pct)
        .slice(0, 4);
    } else {
      rows = state.students.slice(0, 4).map((s) => ({
        id: s.StudentID,
        name: s.FullName,
        obt: s.TotalPaid || 0,
        pct: s.TotalAnnualFee ? Math.round(((s.TotalPaid || 0) / s.TotalAnnualFee) * 100) : 100
      }));
    }

    if (rows.length === 0) {
      setHtml(tbody, '<tr><td colspan="5" class="muted-small">No performance records available.</td></tr>');
      return;
    }

    const html = rows.map((r) => {
      const checked = state.selectedStarIds.has(r.id);
      return `
        <tr class="${checked ? 'is-highlighted' : ''}">
          <td><input type="checkbox" class="star-check" data-star-id="${esc(r.id)}" ${checked ? 'checked' : ''} aria-label="Select ${esc(r.name)}"></td>
          <td>
            <div class="student-cell">
              <span class="mini-avatar" style="background:${avatarColor(r.id)}">${esc(initials(r.name))}</span>
              <span>${esc(r.name)}</span>
            </div>
          </td>
          <td>${esc(r.id)}</td>
          <td>${esc(state.exams.length ? r.obt : formatMoney(r.obt))}</td>
          <td><strong>${esc(r.pct)}%</strong></td>
        </tr>
      `;
    }).join('');
    setHtml(tbody, html);
  }

  function renderDashboardNotices() {
    const list = $('dash-notices-list');
    if (!list) return;
    const items = state.notices.slice(0, 3);
    if (items.length === 0) {
      setHtml(list, '<li class="muted-small">No active notices right now.</li>');
      return;
    }
    const html = items.map((n) => {
      const pClass = n.Priority === 'URGENT' ? 'is-urgent' : (n.Priority === 'HIGH' ? 'is-high' : 'is-normal');
      return `
        <li class="notif-row">
          <div class="notif-thumb ${pClass}">${esc(n.Priority.slice(0, 3))}</div>
          <div class="notif-content">
            <p class="notif-title">${esc(n.Title)}</p>
            <div class="notif-meta">
              <span>${esc(n.TargetClass === 'ALL' ? 'All Classes' : n.TargetClass)}</span>
              <span>• ${esc(n.Date)}</span>
            </div>
          </div>
          <button type="button" class="dots-btn" data-nav="notices" aria-label="View notice details">•••</button>
        </li>
      `;
    }).join('');
    setHtml(list, html);
  }

  function renderDashboardBreakdown() {
    const list = $('dash-breakdown-list');
    const title = $('card-breakdown-title');
    const viewBtn = $('dash-breakdown-viewall');
    const role = state.user.role;

    if (role === 'TEACHER') {
      title.textContent = 'Subject Averages';
      viewBtn.dataset.nav = 'exams';
      const bySub = {};
      state.exams.forEach((e) => {
        if (!bySub[e.Subject]) bySub[e.Subject] = { obt: 0, max: 0, count: 0 };
        bySub[e.Subject].obt += Number(e.ObtainedMarks) || 0;
        bySub[e.Subject].max += Number(e.MaxMarks) || 100;
        bySub[e.Subject].count++;
      });
      const items = Object.entries(bySub).slice(0, 4);
      const colors = ['#f3e8ff|#7c3aed', '#dbeafe|#2563eb', '#fef3c7|#d97706', '#dcfce7|#16a34a'];
      const html = items.map(([sub, d], i) => {
        const [bg, fg] = colors[i % colors.length].split('|');
        const avg = d.max ? Math.round((d.obt / d.max) * 100) : 0;
        return `
          <li class="mini-resource-item">
            <div class="resource-thumb" style="background:${bg};color:${fg}">${esc(sub.slice(0, 2).toUpperCase())}</div>
            <div class="resource-info">
              <strong>${esc(sub)}</strong>
              <span>${esc(d.count)} evaluated papers</span>
            </div>
            <button type="button" class="resource-action" data-nav="exams">${avg}% avg</button>
          </li>
        `;
      }).join('');
      setHtml(list, html || '<li class="muted-small">No exam records yet.</li>');
      return;
    }

    title.textContent = 'Fee Structure';
    viewBtn.dataset.nav = 'fees';
    const fs = state.feeStructure.find((f) => f.Class === 'Class 10') || { TuitionFee: 38000, ExamFee: 3500, TransportFee: 6000, LabFee: 3500 };
    const rows = [
      ['TF', 'Tuition Fee', formatMoney(fs.TuitionFee), '#f3e8ff', '#7c3aed'],
      ['EF', 'Exam Fee', formatMoney(fs.ExamFee), '#dbeafe', '#2563eb'],
      ['TR', 'Transport Fee', formatMoney(fs.TransportFee), '#fef3c7', '#d97706'],
      ['LB', 'Science & CS Lab', formatMoney(fs.LabFee), '#dcfce7', '#16a34a']
    ];
    const html = rows.map((r) => `
      <li class="mini-resource-item">
        <div class="resource-thumb" style="background:${r[3]};color:${r[4]}">${r[0]}</div>
        <div class="resource-info">
          <strong>${r[1]}</strong>
          <span>Annual (${esc(r[2])})</span>
        </div>
        <button type="button" class="resource-action" data-nav="fees">View</button>
      </li>
    `).join('');
    setHtml(list, html);
  }

  function renderDashboardDonut() {
    const container = $('dash-donut-container');
    if (!container) return;

    let present = 0, late = 0, absent = 0;
    if (state.user.role === 'ACCOUNTANT') {
      const fs = state.feeSummary || { totalCollected: 1, totalPending: 0, totalDiscount: 0 };
      present = fs.totalCollected || 1;
      late = fs.totalDiscount || 0;
      absent = fs.totalPending || 0;
      $('card-donut-title').textContent = 'Fee Collection';
    } else {
      $('card-donut-title').textContent = 'Attendance Stats';
      const recs = state.attendance;
      present = recs.filter((r) => r.Status === 'PRESENT').length;
      late = recs.filter((r) => r.Status === 'LATE' || r.Status === 'HALF_DAY').length;
      absent = recs.filter((r) => r.Status === 'ABSENT').length;
    }

    const total = Math.max(1, present + late + absent);
    const radius = 54;
    const circ = 2 * Math.PI * radius;
    const pLen = (present / total) * circ;
    const lLen = (late / total) * circ;
    const aLen = (absent / total) * circ;

    const pOffset = 0;
    const lOffset = -pLen;
    const aOffset = -(pLen + lLen);

    const isAcc = state.user.role === 'ACCOUNTANT';
    const centerVal = isAcc ? `${Math.round((present / total) * 100)}%` : String(present + late + absent);

    const html = `
      <div class="donut-svg-wrap">
        <svg viewBox="0 0 140 140" width="146" height="146" aria-label="Statistics ring chart">
          <circle cx="70" cy="70" r="${radius}" fill="none" stroke="#f1f5f9" stroke-width="14"/>
          <circle cx="70" cy="70" r="${radius}" fill="none" stroke="#7c3aed" stroke-width="14" stroke-linecap="round"
            stroke-dasharray="${Math.max(0, pLen - 6)} ${circ}" stroke-dashoffset="${pOffset}" transform="rotate(-90 70 70)"/>
          ${late > 0 ? `<circle cx="70" cy="70" r="${radius}" fill="none" stroke="#f59e0b" stroke-width="14" stroke-linecap="round"
            stroke-dasharray="${Math.max(0, lLen - 6)} ${circ}" stroke-dashoffset="${lOffset}" transform="rotate(-90 70 70)"/>` : ''}
          ${absent > 0 ? `<circle cx="70" cy="70" r="${radius}" fill="none" stroke="#65a30d" stroke-width="14" stroke-linecap="round"
            stroke-dasharray="${Math.max(0, aLen - 6)} ${circ}" stroke-dashoffset="${aOffset}" transform="rotate(-90 70 70)"/>` : ''}
        </svg>
        <div class="donut-center-label">
          <span>${isAcc ? 'Collected' : 'Total'}</span>
          <strong>${esc(centerVal)}</strong>
        </div>
      </div>
      <div class="donut-legend">
        <span class="legend-item"><span class="legend-dot" style="background:#7c3aed"></span>${isAcc ? 'Paid' : 'Present'}</span>
        <span class="legend-item"><span class="legend-dot" style="background:#f59e0b"></span>${isAcc ? 'Discount' : 'Late'}</span>
        <span class="legend-item"><span class="legend-dot" style="background:#65a30d"></span>${isAcc ? 'Pending' : 'Absent'}</span>
      </div>
    `;
    setHtml(container, html);
  }

  function renderDashboardExamAndPromo() {
    const role = state.user.role;
    if (role === 'ACCOUNTANT') {
      $('card-exams-stat-title').textContent = 'Total Receipts';
      $('dash-exams-count').textContent = String(state.fees.length);
      $('dash-exam-pass-pill').textContent = 'Active';
      $('dash-promo-thumb').textContent = 'FEE';
      $('dash-promo-kicker').textContent = 'Accounts Desk';
      $('card-promo-action-title').textContent = 'Collect Fee & Print Receipt';
      $('dash-promo-cta').dataset.nav = 'fees';
    } else {
      $('card-exams-stat-title').textContent = 'Total Exams';
      const passed = state.exams.filter((e) => e.Grade !== 'F').length;
      const passRate = state.exams.length ? Math.round((passed / state.exams.length) * 100) : 100;
      $('dash-exams-count').textContent = String(state.exams.length);
      $('dash-exam-pass-pill').textContent = `~ ${passRate}%`;
      $('dash-promo-thumb').textContent = 'PDF';
      $('dash-promo-kicker').textContent = 'Academic Hub';
      $('card-promo-action-title').textContent = 'Report Cards & Marksheets';
      $('dash-promo-cta').dataset.nav = 'exams';
    }
  }

  function renderBestPerformers() {
    const chart = $('dash-performers-chart');
    if (!chart) return;

    const palette = [
      ['t-purple', 'f-purple'],
      ['t-amber', 'f-amber'],
      ['t-cyan', 'f-cyan'],
      ['t-coral', 'f-coral']
    ];

    let rows = [];
    if (state.exams.length > 0) {
      const bySub = {};
      state.exams.forEach((e) => {
        const key = `${e.Class} • ${e.Subject}`;
        if (!bySub[key]) bySub[key] = { label: e.Class, sub: e.Subject, obt: 0, max: 0 };
        bySub[key].obt += Number(e.ObtainedMarks) || 0;
        bySub[key].max += Number(e.MaxMarks) || 100;
      });
      rows = Object.values(bySub).map((r) => ({
        label: r.label,
        pill: r.sub,
        pct: r.max ? Math.round((r.obt / r.max) * 100) : 0
      })).sort((a, b) => b.pct - a.pct).slice(0, 4);
    } else {
      rows = [
        { label: 'Class 10', pill: 'Fee Recovery', pct: 86 },
        { label: 'Class 9', pill: 'Fee Recovery', pct: 74 },
        { label: 'Class 8', pill: 'Fee Recovery', pct: 68 }
      ];
    }

    const html = rows.map((r, idx) => {
      const [tCls, fCls] = palette[idx % palette.length];
      return `
        <div class="perf-row">
          <span class="perf-class-label">${esc(r.label)}</span>
          <div class="perf-track ${tCls}">
            <div class="perf-fill ${fCls}" style="width: ${Math.max(38, Math.min(86, r.pct))}%">
              <span class="perf-avatars" aria-hidden="true"><span>A</span><span>D</span><span>I</span></span>
              <span>${esc(r.pill)}</span>
            </div>
            <span class="perf-pct">${r.pct}%</span>
          </div>
        </div>
      `;
    }).join('') + `
      <div class="perf-axis" aria-hidden="true">
        <span></span><span>Q1</span><span>Q2</span><span>Mid-Term</span><span>Target</span>
      </div>
    `;
    setHtml(chart, html);
  }

  /* ========================================================================
   * VIEW 2: Student Directory & Admissions
   * ======================================================================== */
  function renderStudentsView() {
    const isAdmin = state.user.role === 'ADMIN';
    const isTeacher = state.user.role === 'TEACHER';

    $('btn-add-student').hidden = !isAdmin;
    if ($('btn-open-promote')) $('btn-open-promote').hidden = !isAdmin;
    $('btn-export-students').hidden = isTeacher;
    document.querySelectorAll('.col-fee-balance').forEach((el) => { el.hidden = isTeacher; });

    const q = ($('students-search')?.value || '').trim().toLowerCase();
    const cls = $('students-filter-class')?.value || '';
    const st = $('students-filter-status')?.value || '';

    const filtered = state.students.filter((s) => {
      if (cls && s.Class !== cls) return false;
      if (st && s.Status !== st) return false;
      if (q) {
        const hay = `${s.FullName} ${s.StudentID} ${s.AdmissionNo} ${s.Phone} ${s.ParentName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const tbody = $('students-tbody');
    if (filtered.length === 0) {
      setHtml(tbody, `<tr><td colspan="${isTeacher ? 7 : 8}" class="muted-small">No matching students found.</td></tr>`);
      return;
    }

    const html = filtered.map((s) => {
      const statusBadge = s.Status === 'ACTIVE' ? 'badge-green' : 'badge-rose';
      const bal = s.BalanceDue !== undefined ? formatMoney(s.BalanceDue) : '-';
      return `
        <tr>
          <td>
            <div class="student-cell">
              <span class="mini-avatar" style="background:${avatarColor(s.StudentID)}">${esc(initials(s.FullName))}</span>
              <div>
                <strong>${esc(s.FullName)}</strong>
                <div class="muted-small">${esc(s.Gender)} • ${esc(s.BloodGroup)}</div>
              </div>
            </div>
          </td>
          <td><strong>${esc(s.StudentID)}</strong><div class="muted-small">${esc(s.AdmissionNo)}</div></td>
          <td>${esc(s.Class)}-${esc(s.Section)}</td>
          <td>#${esc(s.RollNo)}</td>
          <td>${esc(s.ParentName)}<div class="muted-small">${esc(s.Phone)}</div></td>
          ${isTeacher ? '' : `<td><strong>${esc(bal)}</strong></td>`}
          <td><span class="badge ${statusBadge}">${esc(s.Status)}</span></td>
          <td>
            <div class="action-btn-group">
              <button type="button" class="mini-action-btn" data-stu-view="${esc(s.StudentID)}">Profile</button>
              <button type="button" class="mini-action-btn" data-stu-idcard="${esc(s.StudentID)}">ID Card</button>
              ${isAdmin ? `<button type="button" class="mini-action-btn" data-stu-edit="${esc(s.StudentID)}">Edit</button>` : ''}
              ${isAdmin && s.Status === 'ACTIVE' ? `<button type="button" class="mini-action-btn is-danger" data-stu-del="${esc(s.StudentID)}">Deactivate</button>` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');
    setHtml(tbody, html);
  }

  function openStudentModal(studentId = '') {
    if (state.user.role !== 'ADMIN') return;
    const form = $('student-form');
    form.reset();
    $('stu-id').value = '';
    $('modal-student-title').textContent = 'Admit New Student';

    if (studentId) {
      const s = state.students.find((x) => x.StudentID === studentId);
      if (s) {
        $('modal-student-title').textContent = `Edit Student — ${s.StudentID}`;
        $('stu-id').value = s.StudentID;
        $('stu-fullname').value = s.FullName || '';
        $('stu-admno').value = s.AdmissionNo || '';
        $('stu-class').value = s.Class || 'Class 10';
        $('stu-section').value = s.Section || 'A';
        $('stu-roll').value = s.RollNo || '';
        $('stu-dob').value = s.DOB || '';
        $('stu-gender').value = s.Gender || 'Male';
        $('stu-blood').value = s.BloodGroup || 'O+';
        $('stu-parent').value = s.ParentName || '';
        $('stu-phone').value = s.Phone || '';
        $('stu-email').value = s.Email || '';
        $('stu-annual-fee').value = s.TotalAnnualFee || '';
        $('stu-address').value = s.Address || '';
      }
    }
    $('modal-student').showModal();
  }

  function openStudentProfileModal(studentId) {
    const s = state.students.find((x) => x.StudentID === studentId);
    if (!s) return;
    const isTeacher = state.user.role === 'TEACHER';
    const html = `
      <div class="print-meta-grid">
        <div><strong>Student ID:</strong> ${esc(s.StudentID)}</div>
        <div><strong>Admission No:</strong> ${esc(s.AdmissionNo)}</div>
        <div><strong>Full Name:</strong> ${esc(s.FullName)}</div>
        <div><strong>Class &amp; Roll:</strong> ${esc(s.Class)}-${esc(s.Section)} (Roll #${esc(s.RollNo)})</div>
        <div><strong>DOB / Gender:</strong> ${esc(s.DOB || 'N/A')} • ${esc(s.Gender)}</div>
        <div><strong>Blood Group:</strong> ${esc(s.BloodGroup)}</div>
        <div><strong>Parent / Guardian:</strong> ${esc(s.ParentName)}</div>
        <div><strong>Phone:</strong> ${esc(s.Phone)}</div>
        <div><strong>Email:</strong> ${esc(s.Email || 'N/A')}</div>
        <div><strong>Status:</strong> ${esc(s.Status)}</div>
        ${!isTeacher ? `<div><strong>Annual Fee:</strong> ${esc(formatMoney(s.TotalAnnualFee))}</div>
        <div><strong>Balance Due:</strong> ${esc(formatMoney(s.BalanceDue || 0))}</div>` : ''}
      </div>
      <p class="muted-small"><strong>Address:</strong> ${esc(s.Address || 'N/A')}</p>
      <div class="dialog-foot">
        <button type="button" class="btn btn-soft" data-stu-idcard="${esc(s.StudentID)}">Print ID Card</button>
        ${!isTeacher && state.user.role !== 'ACCOUNTANT' ? `<button type="button" class="btn btn-primary" data-print-report="${esc(s.StudentID)}">Print Report Card</button>` : ''}
      </div>
    `;
    setHtml($('student-profile-body'), html);
    $('modal-student-profile').showModal();
  }

  /* ========================================================================
   * VIEW 3: Daily Attendance Engine
   * ======================================================================== */
  function renderAttendanceView() {
    const isParent = state.user.role === 'PARENT';
    $('attendance-staff-panel').hidden = isParent;
    $('attendance-admin-actions').hidden = isParent;
    $('attendance-parent-panel').hidden = !isParent;

    if (isParent) {
      $('attendance-subtitle').textContent = 'View your child’s monthly attendance calendar and daily log.';
      renderParentAttendance();
      return;
    }

    $('attendance-subtitle').textContent = 'Mark daily class attendance with instant offline sync queueing.';
    if (!$('att-date').value) $('att-date').value = todayYMD();
    loadAttendanceSheet();
  }

  function loadAttendanceSheet() {
    const dateVal = $('att-date').value || todayYMD();
    const cls = $('att-class').value || 'Class 10';
    const sec = $('att-section').value || 'A';

    const classStudents = state.students
      .filter((s) => s.Status === 'ACTIVE' && s.Class === cls && s.Section === sec)
      .sort((a, b) => Number(a.RollNo) - Number(b.RollNo));

    state.attendanceDraft = {};
    classStudents.forEach((s) => {
      const existing = state.attendance.find((a) => a.Date === dateVal && a.StudentID === s.StudentID);
      state.attendanceDraft[s.StudentID] = {
        studentId: s.StudentID,
        studentName: s.FullName,
        status: existing ? existing.Status : 'PRESENT',
        remarks: existing ? (existing.Remarks || '') : ''
      };
    });

    const tbody = $('attendance-tbody');
    if (classStudents.length === 0) {
      setHtml(tbody, `<tr><td colspan="5" class="muted-small">No active students found in ${esc(cls)}-${esc(sec)}.</td></tr>`);
      updateAttendanceLiveCounts();
      return;
    }

    const html = classStudents.map((s) => {
      const draft = state.attendanceDraft[s.StudentID];
      const st = draft.status;
      return `
        <tr>
          <td>#${esc(s.RollNo)}</td>
          <td>
            <div class="student-cell">
              <span class="mini-avatar" style="background:${avatarColor(s.StudentID)}">${esc(initials(s.FullName))}</span>
              <strong>${esc(s.FullName)}</strong>
            </div>
          </td>
          <td>${esc(s.StudentID)}</td>
          <td>
            <div class="att-toggle-group" role="group" aria-label="Attendance status for ${esc(s.FullName)}">
              ${['PRESENT', 'ABSENT', 'LATE', 'HALF_DAY'].map((opt) => `
                <button type="button" class="att-pill-btn ${st === opt ? 'is-selected' : ''}"
                  data-att-stu="${esc(s.StudentID)}" data-status="${opt}">
                  ${opt === 'HALF_DAY' ? 'Half' : opt.charAt(0) + opt.slice(1).toLowerCase()}
                </button>
              `).join('')}
            </div>
          </td>
          <td>
            <input type="text" class="pill-select" data-att-remark="${esc(s.StudentID)}" value="${esc(draft.remarks)}" placeholder="Optional remark..." aria-label="Remark for ${esc(s.FullName)}">
          </td>
        </tr>
      `;
    }).join('');
    setHtml(tbody, html);
    updateAttendanceLiveCounts();
  }

  function updateAttendanceLiveCounts() {
    const vals = Object.values(state.attendanceDraft);
    const p = vals.filter((v) => v.status === 'PRESENT').length;
    const a = vals.filter((v) => v.status === 'ABSENT').length;
    const l = vals.filter((v) => v.status === 'LATE' || v.status === 'HALF_DAY').length;
    setHtml($('att-live-counts'), `
      <span class="badge badge-green">Present: ${p}</span>
      <span class="badge badge-rose">Absent: ${a}</span>
      <span class="badge badge-amber">Late/Half: ${l}</span>
    `);
  }

  function renderParentAttendance() {
    const monthInput = $('parent-att-month');
    if (!monthInput.value) monthInput.value = todayYMD().slice(0, 7);
    const ym = monthInput.value;

    const allRecs = state.attendance.slice().sort((a, b) => b.Date.localeCompare(a.Date));
    const pres = allRecs.filter((r) => r.Status === 'PRESENT').length;
    const abs = allRecs.filter((r) => r.Status === 'ABSENT').length;
    const late = allRecs.filter((r) => r.Status === 'LATE' || r.Status === 'HALF_DAY').length;
    const pct = allRecs.length ? Math.round(((pres + late) / allRecs.length) * 100) : 100;

    setHtml($('parent-att-kpis'), `
      <div class="kpi-card kpi-lavender"><div><span class="kpi-label">Overall Attendance</span><p class="kpi-value">${pct}%</p></div></div>
      <div class="kpi-card kpi-sky"><div><span class="kpi-label">Days Present</span><p class="kpi-value">${pres}</p></div></div>
      <div class="kpi-card kpi-peach"><div><span class="kpi-label">Absent / Late</span><p class="kpi-value">${abs} / ${late}</p></div></div>
    `);

    // Build Month Calendar Grid
    const [yearStr, monStr] = ym.split('-');
    const year = parseInt(yearStr, 10);
    const monthIdx = parseInt(monStr, 10) - 1;
    const firstDay = new Date(year, monthIdx, 1).getDay();
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();

    const byDate = {};
    allRecs.forEach((r) => { byDate[r.Date] = r.Status; });

    let calHtml = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
      .map((d) => `<div class="cal-weekday">${d}</div>`).join('');
    for (let i = 0; i < firstDay; i++) {
      calHtml += '<div class="cal-day-cell is-empty"></div>';
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const ymd = `${ym}-${String(day).padStart(2, '0')}`;
      const st = byDate[ymd] || '';
      const short = st ? st.slice(0, 1) : '';
      calHtml += `
        <div class="cal-day-cell ${st ? 'st-' + st : ''}" title="${esc(ymd + (st ? ': ' + st : ''))}">
          <span>${day}</span>
          ${short ? `<span class="cal-day-tag">${short}</span>` : ''}
        </div>
      `;
    }
    setHtml($('parent-att-calendar'), calHtml);

    const tbodyHtml = allRecs.map((r) => {
      const bCls = r.Status === 'PRESENT' ? 'badge-green' : (r.Status === 'ABSENT' ? 'badge-rose' : 'badge-amber');
      return `
        <tr>
          <td>${esc(r.Date)}</td>
          <td><span class="badge ${bCls}">${esc(r.Status)}</span></td>
          <td>${esc(r.Remarks || '—')}</td>
          <td>${esc(r.MarkedBy || '—')}</td>
        </tr>
      `;
    }).join('');
    setHtml($('parent-att-tbody'), tbodyHtml || '<tr><td colspan="4" class="muted-small">No attendance logs yet.</td></tr>');
  }

  /* ========================================================================
   * VIEW 4: Fees & Receipts Ledger
   * ======================================================================== */
  function renderFeesView() {
    const isParent = state.user.role === 'PARENT';
    $('fees-staff-actions').hidden = isParent;
    $('fees-dues-card').hidden = isParent;

    if (isParent) {
      const fs = state.feeSummary || { annualFee: 0, totalPaid: 0, totalDiscount: 0, balanceDue: 0 };
      $('fees-subtitle').textContent = 'View your child’s fee ledger and reprint official receipts.';
      setHtml($('fees-kpi-row'), `
        <div class="kpi-card kpi-lavender"><div><span class="kpi-label">Annual Fee</span><p class="kpi-value">${esc(formatMoney(fs.annualFee))}</p></div></div>
        <div class="kpi-card kpi-sky"><div><span class="kpi-label">Total Paid (+Disc)</span><p class="kpi-value">${esc(formatMoney(fs.totalPaid))}</p><span class="kpi-sub">Discount: ${esc(formatMoney(fs.totalDiscount))}</span></div></div>
        <div class="kpi-card kpi-peach"><div><span class="kpi-label">Balance Due</span><p class="kpi-value">${esc(formatMoney(fs.balanceDue))}</p></div></div>
      `);
    } else {
      const fs = state.feeSummary || { totalExpected: 0, totalCollected: 0, totalPending: 0, todayCollected: 0 };
      $('fees-subtitle').textContent = 'Collect fees, track pending dues, send WhatsApp reminders, and print receipts.';
      setHtml($('fees-kpi-row'), `
        <div class="kpi-card kpi-lavender"><div><span class="kpi-label">Total Expected</span><p class="kpi-value">${esc(formatMoney(fs.totalExpected))}</p></div></div>
        <div class="kpi-card kpi-sky"><div><span class="kpi-label">Total Collected</span><p class="kpi-value">${esc(formatMoney(fs.totalCollected))}</p><span class="kpi-sub">Today: ${esc(formatMoney(fs.todayCollected))}</span></div></div>
        <div class="kpi-card kpi-peach"><div><span class="kpi-label">Pending Dues</span><p class="kpi-value">${esc(formatMoney(fs.totalPending))}</p></div></div>
      `);
      renderFeesLedgerTable();
    }

    renderReceiptsTable();
  }

  function renderFeesLedgerTable() {
    const q = ($('fees-student-search')?.value || '').trim().toLowerCase();
    const list = state.students.filter((s) => {
      if (s.Status !== 'ACTIVE') return false;
      if (!q) return true;
      return `${s.FullName} ${s.StudentID} ${s.Class}`.toLowerCase().includes(q);
    });

    const html = list.map((s) => {
      const due = Number(s.BalanceDue) || 0;
      const schoolName = state.settings.school_name || 'School';
      const waText = encodeURIComponent(
        `Dear ${s.ParentName || 'Parent'}, gentle reminder from ${schoolName}: Pending fee balance for ${s.FullName} (${s.Class}-${s.Section}, ${s.StudentID}) is ${formatMoney(due)}. Please clear at your earliest convenience.`
      );
      const phoneDigits = String(s.Phone || '').replace(/\D/g, '');
      const waUrl = `https://wa.me/${phoneDigits.length === 10 ? '91' + phoneDigits : phoneDigits}?text=${waText}`;

      return `
        <tr>
          <td><strong>${esc(s.FullName)}</strong><div class="muted-small">${esc(s.StudentID)}</div></td>
          <td>${esc(s.Class)}-${esc(s.Section)}</td>
          <td>${esc(formatMoney(s.TotalAnnualFee))}</td>
          <td>${esc(formatMoney(s.TotalPaid || 0))}</td>
          <td>${esc(formatMoney(s.TotalDiscount || 0))}</td>
          <td><span class="badge ${due > 0 ? 'badge-rose' : 'badge-green'}">${due > 0 ? esc(formatMoney(due)) : 'PAID'}</span></td>
          <td>
            <div class="action-btn-group">
              ${due > 0 ? `<button type="button" class="mini-action-btn" data-collect-for="${esc(s.StudentID)}">Collect</button>` : ''}
              ${due > 0 && phoneDigits ? `<a class="mini-action-btn is-whatsapp" href="${waUrl}" target="_blank" rel="noopener noreferrer">WhatsApp</a>` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');
    setHtml($('fees-ledger-tbody'), html || '<tr><td colspan="7" class="muted-small">No matching fee records.</td></tr>');
  }

  function renderReceiptsTable() {
    const modeFilter = $('fees-mode-filter')?.value || '';
    const rows = state.fees.filter((f) => !modeFilter || f.PaymentMode === modeFilter);

    const html = rows.map((r) => `
      <tr>
        <td><strong>${esc(r.ReceiptNo)}</strong></td>
        <td>${esc(r.Date)}</td>
        <td>${esc(r.StudentName)}<div class="muted-small">${esc(r.ClassSection)}</div></td>
        <td>${esc(r.FeeHead)}</td>
        <td><strong>${esc(formatMoney(r.AmountPaid))}</strong></td>
        <td>${esc(formatMoney(r.Discount || 0))}</td>
        <td><span class="badge badge-purple">${esc(r.PaymentMode)}</span><div class="muted-small">${esc(r.ReferenceNo)}</div></td>
        <td>${esc(formatMoney(r.BalanceAfter))}</td>
        <td><button type="button" class="mini-action-btn" data-print-receipt="${esc(r.ReceiptNo)}">Print</button></td>
      </tr>
    `).join('');
    setHtml($('fees-receipts-tbody'), html || '<tr><td colspan="9" class="muted-small">No receipts found.</td></tr>');
  }

  function openCollectFeeModal(preselectedStudentId = '') {
    const sel = $('fee-student-select');
    const active = state.students.filter((s) => s.Status === 'ACTIVE');
    setHtml(sel, active.map((s) => `<option value="${esc(s.StudentID)}">${esc(s.FullName)} (${esc(s.StudentID)} • ${esc(s.Class)}-${esc(s.Section)})</option>`).join(''));
    if (preselectedStudentId) sel.value = preselectedStudentId;
    $('fee-date').value = todayYMD();
    $('fee-amount').value = '';
    $('fee-discount').value = '0';
    $('fee-ref').value = '';
    updateCollectFeePreview();
    $('modal-collect-fee').showModal();
  }

  function updateCollectFeePreview() {
    const sid = $('fee-student-select').value;
    const stu = state.students.find((s) => s.StudentID === sid);
    const annual = Number(stu?.TotalAnnualFee) || 0;
    const paid = Number(stu?.TotalPaid) || 0;
    const due = Number(stu?.BalanceDue !== undefined ? stu.BalanceDue : annual - paid);
    const amt = Number($('fee-amount').value) || 0;
    const disc = Number($('fee-discount').value) || 0;
    const after = Math.max(0, due - amt - disc);

    $('fee-prev-annual').textContent = formatMoney(annual);
    $('fee-prev-paid').textContent = formatMoney(paid);
    $('fee-prev-due').textContent = formatMoney(due);
    $('fee-balance-after').textContent = formatMoney(after);
  }

  /* ========================================================================
   * VIEW 5: Exams & Report Cards
   * ======================================================================== */
  function renderExamsView() {
    const isParent = state.user.role === 'PARENT';
    $('exams-staff-controls').hidden = isParent;
    $('exams-actions').hidden = isParent;
    $('exams-parent-panel').hidden = !isParent;

    if (isParent) {
      $('exams-subtitle').textContent = 'View subject-wise marks, grades, and print official academic report card.';
      renderParentExams();
      return;
    }

    $('exams-subtitle').textContent = 'Enter subject marks with automatic grade computation and generate printable report cards.';
    loadMarksEntrySheet();
  }

  function loadMarksEntrySheet() {
    const examName = $('exam-name-select').value;
    const cls = $('exam-class-select').value || 'Class 10';
    const sec = $('exam-section-select').value || 'A';
    const subject = $('exam-subject-select').value;
    const maxMarks = Number($('exam-max-marks').value) || 100;

    const classStudents = state.students
      .filter((s) => s.Status === 'ACTIVE' && s.Class === cls && s.Section === sec)
      .sort((a, b) => Number(a.RollNo) - Number(b.RollNo));

    state.marksDraft = {};
    const html = classStudents.map((s) => {
      const existing = state.exams.find((e) =>
        e.ExamName === examName && e.StudentID === s.StudentID && e.Subject === subject
      );
      const obt = existing ? existing.ObtainedMarks : '';
      const grade = existing ? existing.Grade : (obt !== '' ? computeGrade(obt, maxMarks) : '—');
      const rem = existing ? (existing.Remarks || '') : '';

      state.marksDraft[s.StudentID] = {
        studentId: s.StudentID,
        studentName: s.FullName,
        obtainedMarks: obt,
        remarks: rem
      };

      return `
        <tr>
          <td>#${esc(s.RollNo)}</td>
          <td><strong>${esc(s.FullName)}</strong></td>
          <td>${esc(s.StudentID)}</td>
          <td>
            <input type="text" inputmode="numeric" class="pill-select input-xs" data-mark-stu="${esc(s.StudentID)}"
              value="${esc(obt)}" placeholder="0-${maxMarks}" aria-label="Marks for ${esc(s.FullName)}">
          </td>
          <td><span class="badge badge-purple" id="grade-badge-${esc(s.StudentID)}">${esc(grade)}</span></td>
          <td>
            <input type="text" class="pill-select" data-mark-rem="${esc(s.StudentID)}"
              value="${esc(rem)}" placeholder="Remark..." aria-label="Remarks for ${esc(s.FullName)}">
          </td>
          <td>
            <button type="button" class="mini-action-btn" data-print-report="${esc(s.StudentID)}">Report Card</button>
          </td>
        </tr>
      `;
    }).join('');

    setHtml($('exams-entry-tbody'), html || `<tr><td colspan="7" class="muted-small">No active students in ${esc(cls)}-${esc(sec)}.</td></tr>`);
  }

  function renderParentExams() {
    const marks = state.exams;
    let totalObt = 0, totalMax = 0;
    const html = marks.map((m) => {
      totalObt += Number(m.ObtainedMarks) || 0;
      totalMax += Number(m.MaxMarks) || 100;
      const bCls = m.Grade === 'F' ? 'badge-rose' : (m.Grade.startsWith('A') ? 'badge-green' : 'badge-purple');
      return `
        <tr>
          <td>${esc(m.ExamName)}</td>
          <td><strong>${esc(m.Subject)}</strong></td>
          <td>${esc(m.MaxMarks)}</td>
          <td><strong>${esc(m.ObtainedMarks)}</strong></td>
          <td><span class="badge ${bCls}">${esc(m.Grade)}</span></td>
          <td>${esc(m.Remarks || '—')}</td>
        </tr>
      `;
    }).join('');
    setHtml($('exams-parent-tbody'), html || '<tr><td colspan="6" class="muted-small">No exam results published yet.</td></tr>');
    const pct = totalMax ? ((totalObt / totalMax) * 100).toFixed(1) : '0.0';
    $('parent-exam-summary-text').textContent = `Aggregate: ${totalObt} / ${totalMax} (${pct}%) • Overall Grade: ${computeGrade(totalObt, totalMax)}`;
  }

  /* ========================================================================
   * VIEW 6: Class Timetable
   * ======================================================================== */
  function renderTimetableView() {
    const isAdmin = state.user.role === 'ADMIN';
    const isTeacher = state.user.role === 'TEACHER';
    const isParent = state.user.role === 'PARENT';

    $('btn-add-slot').hidden = !isAdmin;
    $('btn-toggle-my-schedule').hidden = !isTeacher;
    $('tt-filter-bar').hidden = isParent;

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const periods = [
      { no: 1, time: '08:30 - 09:15' },
      { no: 2, time: '09:15 - 10:00' },
      { no: 3, time: '10:15 - 11:00' },
      { no: 4, time: '11:00 - 11:45' },
      { no: 5, time: '12:15 - 13:00' },
      { no: 6, time: '13:00 - 13:45' }
    ];

    let slots = [];
    if (isParent) {
      slots = state.timetable;
      $('tt-mode-badge').textContent = 'Child Class Schedule';
    } else if (isTeacher && state.teacherMyScheduleOnly) {
      slots = state.timetable.filter((t) => String(t.TeacherUsername).toLowerCase() === state.user.username.toLowerCase());
      $('tt-mode-badge').textContent = `My Teaching Schedule (${state.user.fullName.split(' (')[0]})`;
      $('btn-toggle-my-schedule').textContent = 'View Full Class Schedule';
    } else {
      const cls = $('tt-class-select').value || 'Class 10';
      const sec = $('tt-section-select').value || 'A';
      slots = state.timetable.filter((t) => t.Class === cls && t.Section === sec);
      $('tt-mode-badge').textContent = `Viewing ${cls}-${sec} Schedule`;
      if (isTeacher) $('btn-toggle-my-schedule').textContent = 'My Teaching Schedule';
    }

    setHtml($('timetable-thead'), `
      <tr>
        <th scope="col">Period / Time</th>
        ${days.map((d) => `<th scope="col">${d}</th>`).join('')}
      </tr>
    `);

    const bodyHtml = periods.map((p) => `
      <tr>
        <th scope="row"><strong>Period ${p.no}</strong><div class="muted-small">${p.time}</div></th>
        ${days.map((d) => {
          const matched = slots.filter((s) => s.DayOfWeek === d && Number(s.PeriodNo) === p.no);
          if (matched.length === 0) return '<td class="muted-small">—</td>';
          return `<td>${matched.map((slot) => {
            const isMine = isTeacher && String(slot.TeacherUsername).toLowerCase() === state.user.username.toLowerCase();
            return `
              <div class="tt-slot-card ${isMine ? 'is-my-class' : ''}" ${isAdmin ? `data-edit-slot="${esc(slot.SlotID)}"` : ''}>
                <span class="tt-slot-sub">${esc(slot.Subject)}</span>
                <span class="tt-slot-teacher">${esc(slot.TeacherName || slot.TeacherUsername)}</span>
                <span class="tt-slot-room">${esc(slot.Class)}-${esc(slot.Section)} • ${esc(slot.RoomNo || 'Room')}</span>
              </div>
            `;
          }).join('')}</td>`;
        }).join('')}
      </tr>
    `).join('');
    setHtml($('timetable-tbody'), bodyHtml);
  }

  function openTimetableModal(slotId = '') {
    if (state.user.role !== 'ADMIN') return;
    const form = $('timetable-form');
    form.reset();
    $('tt-slot-id').value = '';
    $('btn-delete-tt-slot').hidden = true;
    $('tt-form-class').value = $('tt-class-select').value || 'Class 10';
    $('tt-form-section').value = $('tt-section-select').value || 'A';

    if (slotId) {
      const slot = state.timetable.find((s) => s.SlotID === slotId);
      if (slot) {
        $('tt-slot-id').value = slot.SlotID;
        $('tt-form-class').value = slot.Class;
        $('tt-form-section').value = slot.Section;
        $('tt-form-day').value = slot.DayOfWeek;
        $('tt-form-period').value = String(slot.PeriodNo);
        $('tt-form-subject').value = slot.Subject;
        $('tt-form-room').value = slot.RoomNo || '';
        $('tt-form-teacher-user').value = slot.TeacherUsername || '';
        $('tt-form-teacher-name').value = slot.TeacherName || '';
        $('btn-delete-tt-slot').hidden = false;
      }
    }
    $('modal-timetable').showModal();
  }

  /* ========================================================================
   * VIEW 7: Notices & Circulars
   * ======================================================================== */
  function renderNoticesView() {
    const canPost = ['ADMIN', 'TEACHER'].includes(state.user.role);
    $('btn-add-notice').hidden = !canPost;

    const pFilter = $('notices-filter-priority').value;
    const aFilter = $('notices-filter-audience').value;

    const list = state.notices.filter((n) => {
      if (pFilter && n.Priority !== pFilter) return false;
      if (aFilter && n.TargetAudience !== aFilter) return false;
      return true;
    });

    const html = list.map((n) => {
      const pCls = n.Priority === 'URGENT' ? 'badge-rose' : (n.Priority === 'HIGH' ? 'badge-amber' : 'badge-purple');
      const canDelete = state.user.role === 'ADMIN' || (state.user.role === 'TEACHER' && n.PostedBy === state.user.fullName);
      return `
        <article class="notice-card">
          <div class="notice-card-head">
            <span class="badge ${pCls}">${esc(n.Priority)}</span>
            <span class="badge badge-sky">${esc(n.TargetAudience)} • ${esc(n.TargetClass)}</span>
          </div>
          <h2 class="notice-card-title">${esc(n.Title)}</h2>
          <p class="notice-card-msg">${esc(n.Message)}</p>
          <div class="notice-card-foot">
            <span>By ${esc(n.PostedBy)} • ${esc(n.Date)}</span>
            ${canDelete ? `<button type="button" class="mini-action-btn is-danger" data-del-notice="${esc(n.NoticeID)}">Delete</button>` : ''}
          </div>
        </article>
      `;
    }).join('');
    setHtml($('notices-cards-grid'), html || '<p class="muted-small">No notices match your filter.</p>');
  }

  /* ========================================================================
   * VIEW 8: Users, RBAC & Audit Logs (ADMIN ONLY)
   * ======================================================================== */
  async function renderUsersView() {
    if (state.user.role !== 'ADMIN') return;
    const res = await apiCall('get_users');
    if (res && res.success) {
      state.users = res.users || [];
      state.auditLogs = res.auditLogs || [];
    }

    const usersHtml = state.users.map((u) => {
      const roleCls = u.Role === 'ADMIN' ? 'badge-purple' : (u.Role === 'TEACHER' ? 'badge-sky' : (u.Role === 'ACCOUNTANT' ? 'badge-amber' : 'badge-green'));
      const statusCls = u.Status === 'ACTIVE' ? 'badge-green' : 'badge-rose';
      return `
        <tr>
          <td><strong>${esc(u.UserID)}</strong></td>
          <td><code>${esc(u.Username)}</code></td>
          <td>${esc(u.FullName)}</td>
          <td><span class="badge ${roleCls}">${esc(u.Role)}</span></td>
          <td>${esc(u.LinkedStudentID || u.AssignedClass || 'ALL')}</td>
          <td><span class="badge ${statusCls}">${esc(u.Status)}</span></td>
          <td class="muted-small">${esc(u.LastLogin || 'Never')}</td>
          <td>
            <button type="button" class="mini-action-btn" data-edit-user="${esc(u.UserID)}">Edit</button>
          </td>
        </tr>
      `;
    }).join('');
    setHtml($('users-tbody'), usersHtml);
    renderAuditLogsTable();
  }

  function renderAuditLogsTable() {
    const q = ($('audit-search')?.value || '').trim().toLowerCase();
    const list = state.auditLogs.filter((l) => {
      if (!q) return true;
      return `${l.Username} ${l.Role} ${l.Action} ${l.Details}`.toLowerCase().includes(q);
    });
    const html = list.map((l) => `
      <tr>
        <td class="muted-small">${esc(l.Timestamp)}</td>
        <td><strong>${esc(l.Username)}</strong></td>
        <td><span class="badge badge-gray">${esc(l.Role)}</span></td>
        <td><code>${esc(l.Action)}</code></td>
        <td>${esc(l.Details)}</td>
      </tr>
    `).join('');
    setHtml($('audit-tbody'), html || '<tr><td colspan="5" class="muted-small">No matching audit logs.</td></tr>');
  }

  function openUserModal(userId = '') {
    const form = $('user-form');
    form.reset();
    $('usr-id').value = '';
    $('usr-pin').required = true;
    $('usr-pin-hint').textContent = '(Required for new users, min 4 digits)';
    $('modal-user-title').textContent = 'Create User Account';

    if (userId) {
      const u = state.users.find((x) => x.UserID === userId);
      if (u) {
        $('modal-user-title').textContent = `Edit User — ${u.UserID}`;
        $('usr-id').value = u.UserID;
        $('usr-username').value = u.Username;
        $('usr-fullname').value = u.FullName;
        $('usr-role').value = u.Role;
        $('usr-status').value = u.Status;
        $('usr-assigned-class').value = u.AssignedClass || '';
        $('usr-linked-student').value = u.LinkedStudentID || '';
        $('usr-pin').required = false;
        $('usr-pin-hint').textContent = '(Leave blank to keep existing PIN)';
      }
    }
    $('modal-user').showModal();
  }

  /* ========================================================================
   * VIEW 9: School Settings & DB Setup (ADMIN ONLY)
   * ======================================================================== */
  async function refreshAdminDbHealth() {
    const titleEl = $('settings-db-status-title');
    const subEl = $('settings-db-status-sub');
    const sheetLink = $('settings-sheet-link');
    const cardBox = $('settings-db-health');
    if (!titleEl || !subEl) return;

    updateSyncIndicators();

    if (!state.gasUrl) {
      titleEl.textContent = 'Running in Local Sandbox Mode';
      subEl.textContent = 'All 10 tables are active in browser storage. Paste your deployed Apps Script /exec URL below to connect Google Sheets.';
      if (sheetLink) sheetLink.hidden = true;
      if (cardBox) cardBox.classList.remove('is-live', 'is-warn');
      return;
    }

    titleEl.textContent = 'Checking Google Apps Script API...';
    const ping = await apiCall('ping');
    if (ping && ping.success) {
      if (ping.initialized) {
        titleEl.textContent = 'Connected • All 10 Google Sheets Initialized';
        subEl.textContent = `${ping.schoolName || 'School ERP'} • Session ${ping.session || '2026-27'} • Server: ${ping.serverTime || 'Online'}`;
        if (cardBox) {
          cardBox.classList.add('is-live');
          cardBox.classList.remove('is-warn');
        }
      } else {
        titleEl.textContent = 'API Connected • Sheets Not Initialized Yet';
        subEl.textContent = 'Click "Initialize 10 Sheets (Setup)" below to create and seed all 10 database tabs.';
        if (cardBox) {
          cardBox.classList.add('is-warn');
          cardBox.classList.remove('is-live');
        }
      }
      if (sheetLink) {
        if (ping.spreadsheetUrl) {
          sheetLink.href = ping.spreadsheetUrl;
          sheetLink.hidden = false;
        } else {
          sheetLink.hidden = true;
        }
      }
    } else {
      titleEl.textContent = 'Connection Error • Unable to Reach Apps Script';
      subEl.textContent = ping?.error || 'Verify your Web App /exec URL and ensure "Who has access" is set to "Anyone".';
      if (sheetLink) sheetLink.hidden = true;
      if (cardBox) {
        cardBox.classList.add('is-warn');
        cardBox.classList.remove('is-live');
      }
    }
  }

  function renderSettingsView() {
    if (state.user.role !== 'ADMIN') return;
    $('set-school-name').value = state.settings.school_name || '';
    $('set-tagline').value = state.settings.tagline || '';
    $('set-affiliation').value = state.settings.affiliation_no || '';
    $('set-session').value = state.settings.session || '';
    $('set-currency').value = state.settings.currency || 'INR';
    $('set-phone').value = state.settings.phone || '';
    $('set-address').value = state.settings.address || '';
    $('set-gas-url').value = state.gasUrl || '';
    refreshAdminDbHealth();

    const fsHtml = state.feeStructure.map((row, idx) => `
      <tr data-fs-idx="${idx}">
        <td><strong>${esc(row.Class)}</strong></td>
        <td><input type="text" inputmode="numeric" class="pill-select input-xs" data-fs-field="TuitionFee" value="${esc(row.TuitionFee)}"></td>
        <td><input type="text" inputmode="numeric" class="pill-select input-xs" data-fs-field="ExamFee" value="${esc(row.ExamFee)}"></td>
        <td><input type="text" inputmode="numeric" class="pill-select input-xs" data-fs-field="TransportFee" value="${esc(row.TransportFee)}"></td>
        <td><input type="text" inputmode="numeric" class="pill-select input-xs" data-fs-field="LabFee" value="${esc(row.LabFee)}"></td>
        <td><strong class="fs-row-total">${esc(formatMoney(row.TotalAnnualFee))}</strong></td>
      </tr>
    `).join('');
    setHtml($('fee-structure-tbody'), fsHtml);
  }

  /* ========================================================================
   * Print Renderers (Fee Receipt, Report Card, Student ID Card)
   * ======================================================================== */
  function showPrintPreview(title, htmlContent, immediatePrint = false) {
    $('print-preview-title').textContent = title;
    setHtml($('print-preview-canvas'), htmlContent);
    setHtml($('print-stage'), htmlContent);
    if (immediatePrint) {
      window.print();
    } else {
      $('modal-print-preview').showModal();
    }
  }

  function printFeeReceipt(receiptNo) {
    const r = state.fees.find((f) => f.ReceiptNo === receiptNo);
    if (!r) return showToast('Receipt not found.', 'error');
    const stu = state.students.find((s) => s.StudentID === r.StudentID);
    const s = state.settings;

    const html = `
      <article class="print-doc">
        <div class="print-doc-header">
          <div>
            <h1 class="print-school-name">${esc(s.school_name || "St. Xavier's International Academy")}</h1>
            <p class="print-school-meta">${esc(s.address || '')} • Ph: ${esc(s.phone || '')}</p>
            <p class="print-school-meta">Affiliation No: ${esc(s.affiliation_no || 'CBSE-1530294')} • Session: ${esc(s.session || '2026-27')}</p>
          </div>
          <div class="print-doc-badge">Official Fee Receipt</div>
        </div>

        <div class="print-meta-grid">
          <div><strong>Receipt No:</strong> ${esc(r.ReceiptNo)}</div>
          <div><strong>Date:</strong> ${esc(r.Date)}</div>
          <div><strong>Student Name:</strong> ${esc(r.StudentName)} (${esc(r.StudentID)})</div>
          <div><strong>Class &amp; Section:</strong> ${esc(r.ClassSection)}</div>
          <div><strong>Parent / Guardian:</strong> ${esc(stu ? stu.ParentName : 'Registered Guardian')}</div>
          <div><strong>Payment Mode:</strong> ${esc(r.PaymentMode)} (Ref: ${esc(r.ReferenceNo)})</div>
        </div>

        <table class="print-table">
          <thead>
            <tr>
              <th>Description / Fee Head</th>
              <th>Concession / Discount</th>
              <th>Amount Paid</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>${esc(r.FeeHead)}</td>
              <td>${esc(formatMoney(r.Discount || 0))}</td>
              <td><strong>${esc(formatMoney(r.AmountPaid))}</strong></td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <th colspan="2">Remaining Annual Fee Balance</th>
              <th>${esc(formatMoney(r.BalanceAfter))}</th>
            </tr>
          </tfoot>
        </table>

        <p style="font-size:0.84rem;margin:8px 0;">
          <strong>Amount in Words:</strong> ${esc(numberToWords(r.AmountPaid))}
        </p>

        <div class="print-signatures">
          <div class="print-sig-line">Parent / Guardian</div>
          <div class="print-sig-line">Collected By: ${esc(r.CollectedBy)}</div>
        </div>
      </article>
    `;
    showPrintPreview(`Fee Receipt — ${r.ReceiptNo}`, html);
  }

  function printReportCard(studentId) {
    const stu = state.students.find((s) => s.StudentID === studentId);
    if (!stu) return showToast('Student record not found.', 'error');
    const marks = state.exams.filter((e) => e.StudentID === studentId);
    if (marks.length === 0) return showToast('No exam marks entered for this student yet.', 'error');

    const s = state.settings;
    const examTitle = marks[0].ExamName || 'Mid-Term 2026';
    let totalObt = 0, totalMax = 0;
    marks.forEach((m) => {
      totalObt += Number(m.ObtainedMarks) || 0;
      totalMax += Number(m.MaxMarks) || 100;
    });
    const pct = totalMax ? ((totalObt / totalMax) * 100).toFixed(2) : '0.00';
    const overallGrade = computeGrade(totalObt, totalMax);
    const resultStatus = marks.some((m) => m.Grade === 'F') ? 'NEEDS IMPROVEMENT' : 'PASS / PROMOTED';

    const attRecs = state.attendance.filter((a) => a.StudentID === studentId);
    const attPres = attRecs.filter((a) => a.Status === 'PRESENT' || a.Status === 'LATE').length;
    const attPct = attRecs.length ? Math.round((attPres / attRecs.length) * 100) + '%' : 'N/A';

    const html = `
      <article class="print-doc">
        <div class="print-doc-header">
          <div>
            <h1 class="print-school-name">${esc(s.school_name || "St. Xavier's International Academy")}</h1>
            <p class="print-school-meta">${esc(s.tagline || '')}</p>
            <p class="print-school-meta">${esc(s.address || '')} • Affiliation: ${esc(s.affiliation_no || '')}</p>
          </div>
          <div class="print-doc-badge">Progress Report Card</div>
        </div>

        <div class="print-meta-grid">
          <div><strong>Examination:</strong> ${esc(examTitle)} (${esc(s.session || '2026-27')})</div>
          <div><strong>Student ID / Adm No:</strong> ${esc(stu.StudentID)} / ${esc(stu.AdmissionNo)}</div>
          <div><strong>Student Name:</strong> ${esc(stu.FullName)}</div>
          <div><strong>Class &amp; Roll No:</strong> ${esc(stu.Class)}-${esc(stu.Section)} • Roll #${esc(stu.RollNo)}</div>
          <div><strong>Parent / Guardian:</strong> ${esc(stu.ParentName)}</div>
          <div><strong>Attendance:</strong> ${esc(attPct)}</div>
        </div>

        <table class="print-table">
          <thead>
            <tr>
              <th>Subject</th>
              <th>Max Marks</th>
              <th>Obtained Marks</th>
              <th>Grade</th>
              <th>Teacher Remarks</th>
            </tr>
          </thead>
          <tbody>
            ${marks.map((m) => `
              <tr>
                <td><strong>${esc(m.Subject)}</strong></td>
                <td>${esc(m.MaxMarks)}</td>
                <td>${esc(m.ObtainedMarks)}</td>
                <td><strong>${esc(m.Grade)}</strong></td>
                <td>${esc(m.Remarks || '—')}</td>
              </tr>
            `).join('')}
          </tbody>
          <tfoot>
            <tr>
              <th>Grand Total</th>
              <th>${totalMax}</th>
              <th>${totalObt} (${pct}%)</th>
              <th>${overallGrade}</th>
              <th>Result: ${resultStatus}</th>
            </tr>
          </tfoot>
        </table>

        <p style="font-size:0.75rem;color:#475569;">
          Grading Scale: A+ (90–100%), A (80–89%), B+ (70–79%), B (60–69%), C (50–59%), D (35–49%), F (&lt;35%).
        </p>

        <div class="print-signatures">
          <div class="print-sig-line">Class Teacher</div>
          <div class="print-sig-line">Parent / Guardian</div>
          <div class="print-sig-line">Principal</div>
        </div>
      </article>
    `;
    showPrintPreview(`Report Card — ${stu.FullName}`, html);
  }

  function printStudentIdCard(studentId) {
    const stu = state.students.find((s) => s.StudentID === studentId);
    if (!stu) return showToast('Student record not found.', 'error');
    const s = state.settings;

    const html = `
      <div class="id-card-sheet">
        <article class="id-card-box">
          <div class="id-card-banner">
            <h2>${esc(s.school_name || "St. Xavier's International Academy")}</h2>
            <p>STUDENT IDENTITY CARD • SESSION ${esc(s.session || '2026-27')}</p>
          </div>
          <div class="id-card-body">
            <div class="id-photo-box">${esc(initials(stu.FullName))}</div>
            <div class="id-details">
              <p><strong>${esc(stu.FullName)}</strong></p>
              <p>ID: <strong>${esc(stu.StudentID)}</strong> (${esc(stu.AdmissionNo)})</p>
              <p>Class: <strong>${esc(stu.Class)}-${esc(stu.Section)}</strong> • Roll #${esc(stu.RollNo)}</p>
              <p>DOB: ${esc(stu.DOB || 'N/A')} • Blood: <strong>${esc(stu.BloodGroup)}</strong></p>
              <p>Guardian: ${esc(stu.ParentName)}</p>
              <p>Emergency: <strong>${esc(stu.Phone)}</strong></p>
            </div>
          </div>
          <div class="id-card-foot">
            <span>${esc(s.phone || '')}</span>
            <span>Principal Signatory</span>
          </div>
        </article>
      </div>
    `;
    showPrintPreview(`Student ID Card — ${stu.StudentID}`, html);
  }

  function printClassTimetable() {
    const cls = $('tt-class-select')?.value || 'Class 10';
    const sec = $('tt-section-select')?.value || 'A';
    const tableClone = $('timetable-table').cloneNode(true);
    const s = state.settings;
    const html = `
      <article class="print-doc">
        <div class="print-doc-header">
          <div>
            <h1 class="print-school-name">${esc(s.school_name || "St. Xavier's International Academy")}</h1>
            <p class="print-school-meta">Session: ${esc(s.session || '2026-27')}</p>
          </div>
          <div class="print-doc-badge">Class Timetable — ${esc(cls)}-${esc(sec)}</div>
        </div>
        <div class="print-table-wrap">${tableClone.outerHTML}</div>
      </article>
    `;
    showPrintPreview(`Timetable — ${cls}-${sec}`, html);
  }

  /* ========================================================================
   * CSV Export Helper
   * ======================================================================== */
  function downloadCSV(filename, headers, rows) {
    const escapeCsv = (val) => `"${String(val === undefined || val === null ? '' : val).replace(/"/g, '""')}"`;
    const csv = [headers.map(escapeCsv).join(',')]
      .concat(rows.map((r) => r.map(escapeCsv).join(',')))
      .join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  /* ========================================================================
   * Confirmation Dialog Helper
   * ======================================================================== */
  function askConfirm(title, message, onConfirm) {
    $('confirm-title').textContent = title;
    $('confirm-message').textContent = message;
    state.confirmCallback = onConfirm;
    $('modal-confirm').showModal();
  }

  /* ========================================================================
   * Mobile Scroll-Snap Drawer & Dialog Polyfills (Modern Web Guidance)
   * ======================================================================== */
  function initNavigationDrawer() {
    const drawer = $('mobile-drawer');
    const openBtn = $('drawer-open');
    const closeBtn = $('drawer-close');
    if (!drawer || !openBtn || !closeBtn) return;

    const scroller = drawer.querySelector('.Drawer-scroller');
    const sheet = drawer.querySelector('.Drawer-sheet');

    async function openDrawer() {
      drawer.showModal();
      if (!CSS.supports('scroll-initial-target', 'nearest')) {
        scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'instant' });
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      }
      scroller.scrollTo({ left: 0, behavior: 'auto' });
    }

    function closeDrawer() {
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'auto' });
    }

    const visibleThreshold = 1 / Math.max(320, window.innerWidth);
    const observer = new IntersectionObserver((entries) => {
      const entry = entries.at(-1);
      if (!entry) return;
      if (entry.intersectionRatio < visibleThreshold && drawer.open) {
        drawer.close();
        openBtn.setAttribute('aria-expanded', 'false');
      }
      if (entry.intersectionRatio >= 0.99) {
        openBtn.setAttribute('aria-expanded', 'true');
      }
    }, { root: drawer, threshold: [visibleThreshold, 1] });
    observer.observe(sheet);

    if (!CSS.supports('animation-timeline: scroll()')) {
      scroller.addEventListener('scroll', () => {
        const ratio = 1 - scroller.scrollLeft / Math.max(1, sheet.offsetWidth);
        drawer.style.setProperty('--drawer-backdrop', String(Math.max(0, Math.min(1, ratio))));
      });
    }

    openBtn.addEventListener('click', openDrawer);
    closeBtn.addEventListener('click', closeDrawer);
    drawer.addEventListener('click', (e) => {
      if (!sheet.contains(e.target)) closeDrawer();
      if (e.target.closest('[data-nav]')) closeDrawer();
    });
    drawer.addEventListener('cancel', (e) => {
      if (e.cancelable) {
        e.preventDefault();
        closeDrawer();
      }
    });
  }

  function initDesktopSidebarToggle() {
    const shell = $('app-shell');
    const modeExpandedBtn = $('btn-mode-expanded');
    const modeCompactBtn = $('btn-mode-compact');
    const railExpandBtn = $('btn-rail-expand');
    const sidebarSearchBtn = $('btn-sidebar-search');
    if (!shell) return;

    const applySidebarState = (collapsed) => {
      shell.classList.toggle('is-sidebar-collapsed', collapsed);
      if (modeExpandedBtn) {
        modeExpandedBtn.classList.toggle('is-active', !collapsed);
        modeExpandedBtn.setAttribute('aria-pressed', String(!collapsed));
      }
      if (modeCompactBtn) {
        modeCompactBtn.classList.toggle('is-active', collapsed);
        modeCompactBtn.setAttribute('aria-pressed', String(collapsed));
      }
    };

    const setCollapsed = (collapsed) => {
      applySidebarState(collapsed);
      localStorage.setItem(STORAGE_KEYS.SIDEBAR_COLLAPSED, String(collapsed));
    };

    applySidebarState(localStorage.getItem(STORAGE_KEYS.SIDEBAR_COLLAPSED) === 'true');

    if (modeCompactBtn) modeCompactBtn.addEventListener('click', () => setCollapsed(true));
    if (modeExpandedBtn) modeExpandedBtn.addEventListener('click', () => setCollapsed(false));
    if (railExpandBtn) railExpandBtn.addEventListener('click', () => setCollapsed(false));
    if (sidebarSearchBtn) {
      sidebarSearchBtn.addEventListener('click', () => {
        const inp = $('global-search-input');
        if (inp) { inp.focus(); inp.select(); }
      });
    }

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        const tag = document.activeElement?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        e.preventDefault();
        setCollapsed(!shell.classList.contains('is-sidebar-collapsed'));
      }
    });
  }

  /* ========================================================================
   * Event Wiring (Zero inline JS handlers)
   * ======================================================================== */
  function bindEvents() {
    initNavigationDrawer();
    initDesktopSidebarToggle();

    // Safari fallback for <dialog closedby="any">
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (ev, dlg) => {
        const r = dlg.getBoundingClientRect();
        return ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom;
      };
      document.querySelectorAll('dialog[closedby="any"]').forEach((dlg) => {
        let pressedOut = false;
        dlg.addEventListener('pointerdown', (ev) => { pressedOut = outside(ev, dlg); });
        dlg.addEventListener('pointerup', (ev) => { if (pressedOut && outside(ev, dlg)) dlg.close(); });
      });
    }

    // Online / Offline listeners for Sync Queue
    window.addEventListener('online', () => {
      showToast('Back online. Checking offline sync queue...', 'info');
      if (state.offlineQueue.length > 0) flushOfflineQueue();
    });

    // Global dialog close buttons & light-dismiss outside pointer check
    document.addEventListener('click', (e) => {
      const closeTarget = e.target.closest('[data-close-dialog]');
      if (closeTarget) {
        const dlg = $(closeTarget.dataset.closeDialog);
        if (dlg && dlg.open) dlg.close();
        return;
      }

      const navBtn = e.target.closest('[data-nav]');
      if (navBtn) {
        navigateTo(navBtn.dataset.nav);
        return;
      }

      const fillBtn = e.target.closest('[data-fill-user]');
      if (fillBtn) {
        if (state.authMode !== 'signin') {
          switchAuthMode('signin', { focusFirst: false });
        }
        $('login-username').value = fillBtn.dataset.fillUser;
        $('login-pin').value = fillBtn.dataset.fillPin;
        $('login-error').hidden = true;
        hideAuthStatusBanner();
        document.querySelectorAll('.role-chip').forEach((chip) => {
          chip.classList.toggle('is-picked', chip === fillBtn);
        });
        return;
      }

      // Auth 3-way tab or inline mode switchers
      const modeTab = e.target.closest('[data-auth-mode]');
      if (modeTab) {
        switchAuthMode(modeTab.dataset.authMode);
        return;
      }
      const inlineSwitch = e.target.closest('[data-switch-auth]');
      if (inlineSwitch) {
        switchAuthMode(inlineSwitch.dataset.switchAuth);
        return;
      }

      // Secret Show/Hide toggle buttons across Sign In, Sign Up & Forgot Password (preserves eye icon)
      const secretToggle = e.target.closest('[data-toggle-secret]');
      if (secretToggle) {
        const inp = $(secretToggle.dataset.toggleSecret);
        if (inp) {
          const showing = inp.type === 'text';
          const nextShow = !showing;
          inp.type = nextShow ? 'text' : 'password';
          secretToggle.setAttribute('aria-pressed', String(nextShow));
          secretToggle.setAttribute('aria-label', nextShow ? 'Hide password' : 'Show password');
          const lbl = secretToggle.querySelector('.pin-toggle-label');
          if (lbl) {
            lbl.textContent = nextShow ? 'Hide' : 'Show';
          } else {
            secretToggle.textContent = nextShow ? 'Hide' : 'Show';
          }
        }
        return;
      }

      // Dashboard quick actions
      const actBtn = e.target.closest('[data-action]');
      if (actBtn) {
        const act = actBtn.dataset.action;
        if (act === 'quick-admit') openStudentModal();
        else if (act === 'quick-fee') openCollectFeeModal();
        else if (act === 'print-timetable') printClassTimetable();
        return;
      }

      // Student Directory actions
      if (e.target.closest('[data-stu-view]')) {
        openStudentProfileModal(e.target.closest('[data-stu-view]').dataset.stuView);
      } else if (e.target.closest('[data-stu-edit]')) {
        openStudentModal(e.target.closest('[data-stu-edit]').dataset.stuEdit);
      } else if (e.target.closest('[data-stu-idcard]')) {
        printStudentIdCard(e.target.closest('[data-stu-idcard]').dataset.stuIdcard);
      } else if (e.target.closest('[data-stu-del]')) {
        const sid = e.target.closest('[data-stu-del]').dataset.stuDel;
        askConfirm('Deactivate Student', `Mark student ${sid} as TC_ISSUED / Inactive?`, async () => {
          const res = await apiCall('delete_student', { studentId: sid, status: 'TC_ISSUED' });
          if (res.success) {
            showToast(`Student ${sid} marked TC_ISSUED.`, 'success');
            await refreshBootstrap();
            renderStudentsView();
          } else showToast(res.error || 'Action failed.', 'error');
        });
      }

      // Attendance pill toggles
      const attPill = e.target.closest('[data-att-stu]');
      if (attPill) {
        const sid = attPill.dataset.attStu;
        const st = attPill.dataset.status;
        if (state.attendanceDraft[sid]) {
          state.attendanceDraft[sid].status = st;
        }
        attPill.parentElement.querySelectorAll('.att-pill-btn').forEach((b) => {
          b.classList.toggle('is-selected', b === attPill);
        });
        updateAttendanceLiveCounts();
      }

      // Fees actions
      if (e.target.closest('[data-collect-for]')) {
        openCollectFeeModal(e.target.closest('[data-collect-for]').dataset.collectFor);
      } else if (e.target.closest('[data-print-receipt]')) {
        printFeeReceipt(e.target.closest('[data-print-receipt]').dataset.printReceipt);
      } else if (e.target.closest('[data-print-report]')) {
        printReportCard(e.target.closest('[data-print-report]').dataset.printReport);
      }

      // Timetable slot edit
      if (e.target.closest('[data-edit-slot]')) {
        openTimetableModal(e.target.closest('[data-edit-slot]').dataset.editSlot);
      }

      // Delete notice (Optimistic UI: 0ms removal with rollback on error)
      if (e.target.closest('[data-del-notice]')) {
        const nid = e.target.closest('[data-del-notice]').dataset.delNotice;
        askConfirm('Delete Notice', `Remove circular ${nid}?`, async () => {
          const prevNotices = state.notices.slice();
          state.notices = state.notices.filter((n) => String(n.NoticeID) !== String(nid));
          renderNoticesView();
          buildNavigationMenus();
          const res = await apiCall('delete_notice', { noticeId: nid }, { queueIfOffline: true });
          if (res.success) {
            showToast(res.queued ? 'Notice removed locally; queued to sync.' : 'Notice deleted.', res.queued ? 'info' : 'success');
            if (!res.queued) {
              localStorage.setItem(STORAGE_KEYS.BOOTSTRAP_CACHE, JSON.stringify({
                user: state.user, settings: state.settings, feeStructure: state.feeStructure,
                students: state.students, attendance: state.attendance,
                todayAttendanceSummary: state.todayAttendanceSummary,
                fees: state.fees, feeSummary: state.feeSummary,
                exams: state.exams, timetable: state.timetable, notices: state.notices
              }));
            }
          } else {
            state.notices = prevNotices;
            renderNoticesView();
            buildNavigationMenus();
            showToast(res.error || 'Failed to delete notice.', 'error');
          }
        });
      }

      // Edit user
      if (e.target.closest('[data-edit-user]')) {
        openUserModal(e.target.closest('[data-edit-user]').dataset.editUser);
      }
    });

    // Star students checkbox change
    document.addEventListener('change', (e) => {
      if (e.target.matches('[data-star-id]')) {
        const id = e.target.dataset.starId;
        if (e.target.checked) state.selectedStarIds.add(id);
        else state.selectedStarIds.delete(id);
        renderStarStudents();
      }
    });

    // Attendance remarks & Exam marks live input
    document.addEventListener('input', (e) => {
      if (e.target.matches('[data-att-remark]')) {
        const sid = e.target.dataset.attRemark;
        if (state.attendanceDraft[sid]) state.attendanceDraft[sid].remarks = e.target.value;
      }
      if (e.target.matches('[data-mark-stu]')) {
        const sid = e.target.dataset.markStu;
        const maxMarks = Number($('exam-max-marks').value) || 100;
        const val = e.target.value.trim();
        if (state.marksDraft[sid]) state.marksDraft[sid].obtainedMarks = val;
        const badge = $(`grade-badge-${sid}`);
        if (badge) badge.textContent = val === '' ? '—' : computeGrade(val, maxMarks);
      }
      if (e.target.matches('[data-mark-rem]')) {
        const sid = e.target.dataset.markRem;
        if (state.marksDraft[sid]) state.marksDraft[sid].remarks = e.target.value;
      }
      if (e.target.matches('[data-fs-field]')) {
        const tr = e.target.closest('tr');
        const getV = (f) => Number(tr.querySelector(`[data-fs-field="${f}"]`).value) || 0;
        const total = getV('TuitionFee') + getV('ExamFee') + getV('TransportFee') + getV('LabFee');
        tr.querySelector('.fs-row-total').textContent = formatMoney(total);
      }
    });

    // =====================================================================
    // Authentication Studio: 3-Way Toggle, Sign In, Sign Up & Forgot Password
    // =====================================================================
    const AUTH_MODES = ['signin', 'signup', 'forgot'];
    const AUTH_COPY = {
      signin: {
        heading: 'Sign in to your portal',
        sub: 'Role-based access for Administration, Faculty, Accounts & Parents.'
      },
      signup: {
        heading: 'Create your portal account',
        sub: 'Register as a Parent, Faculty member, or Staff officer with instant access.'
      },
      forgot: {
        heading: 'Recover your account',
        sub: 'Verify your identity with a 6-digit code to set a new PIN or password.'
      }
    };

    function showAuthStatusBanner(msg, variant = 'success') {
      const banner = $('auth-status-banner');
      if (!banner) return;
      banner.textContent = msg;
      banner.classList.toggle('is-info', variant === 'info');
      banner.hidden = false;
    }

    function hideAuthStatusBanner() {
      const banner = $('auth-status-banner');
      if (banner) banner.hidden = true;
    }

    function clearAllAuthErrors() {
      ['login-error', 'signup-error', 'forgot-req-error', 'forgot-reset-error'].forEach((id) => {
        const el = $(id);
        if (el) el.hidden = true;
      });
    }

    function setButtonBusy(btn, busy, busyLabel) {
      if (!btn) return;
      if (busy) {
        if (!btn.dataset.origHtml) btn.dataset.origHtml = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = `<span class="auth-spinner" aria-hidden="true"></span><span>${esc(busyLabel)}</span>`;
      } else {
        btn.disabled = false;
        if (btn.dataset.origHtml) btn.innerHTML = btn.dataset.origHtml;
      }
    }

    function setForgotStep(step) {
      const isStep2 = step === 2;
      $('forgot-request-form').hidden = isStep2;
      $('forgot-reset-form').hidden = !isStep2;
      const p1 = $('forgot-step-pill-1');
      const p2 = $('forgot-step-pill-2');
      if (p1 && p2) {
        p1.classList.toggle('is-current', !isStep2);
        p1.classList.toggle('is-done', isStep2);
        p2.classList.toggle('is-current', isStep2);
        if (!isStep2) {
          p1.setAttribute('aria-current', 'step');
          p2.removeAttribute('aria-current');
        } else {
          p2.setAttribute('aria-current', 'step');
          p1.removeAttribute('aria-current');
        }
      }
    }

    function switchAuthMode(nextMode, options = {}) {
      if (!AUTH_MODES.includes(nextMode)) return;
      const { keepStatus = false, focusFirst = true } = options;
      const prevIdx = AUTH_MODES.indexOf(state.authMode);
      const nextIdx = AUTH_MODES.indexOf(nextMode);
      const direction = nextIdx >= prevIdx ? 'forward' : 'backward';

      // Preserve typed username across tabs so the user never re-types it
      const typedUser =
        (state.authMode === 'signin' && $('login-username')?.value.trim()) ||
        (state.authMode === 'signup' && $('signup-username')?.value.trim()) ||
        (state.authMode === 'forgot' && $('forgot-username')?.value.trim()) || '';

      state.authMode = nextMode;

      const applyDomSwitch = () => {
        const tablist = $('auth-tablist');
        if (tablist) tablist.style.setProperty('--auth-tab-idx', String(nextIdx));

        AUTH_MODES.forEach((m) => {
          const tab = $(`auth-tab-${m}`);
          const panel = $(`auth-panel-${m}`);
          const active = m === nextMode;
          if (tab) {
            tab.setAttribute('aria-selected', String(active));
            tab.tabIndex = active ? 0 : -1;
          }
          if (panel) {
            panel.hidden = !active;
            panel.classList.remove('is-anim-forward', 'is-anim-backward');
            if (active) {
              // Trigger reflow so directional slide plays smoothly on consecutive switches
              void panel.offsetWidth;
              panel.classList.add(direction === 'forward' ? 'is-anim-forward' : 'is-anim-backward');
            }
          }
        });

        const copy = AUTH_COPY[nextMode];
        $('auth-heading').textContent = copy.heading;
        if ($('auth-subheading')) $('auth-subheading').textContent = copy.sub;

        clearAllAuthErrors();
        if (!keepStatus) hideAuthStatusBanner();

        if (typedUser) {
          if (nextMode === 'signin' && !$('login-username').value.trim()) $('login-username').value = typedUser;
          if (nextMode === 'forgot' && !$('forgot-username').value.trim()) $('forgot-username').value = typedUser;
          if (nextMode === 'signup' && !$('signup-username').value.trim()) $('signup-username').value = typedUser;
        }

        if (nextMode === 'forgot' && !state.resetIdentifier) {
          setForgotStep(1);
        }
      };

      applyDomSwitch();

      if (focusFirst) {
        const targetFocus =
          nextMode === 'signin' ? ($('login-username').value ? $('login-pin') : $('login-username')) :
          nextMode === 'signup' ? $('signup-fullname') :
          ($('forgot-reset-form').hidden ? $('forgot-username') : $('forgot-otp'));
        if (targetFocus) targetFocus.focus({ preventScroll: true });
      }
    }

    // Accessible Left/Right/Home/End keyboard navigation on the 3-way toggle tablist
    $('auth-tablist')?.addEventListener('keydown', (e) => {
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      const curIdx = AUTH_MODES.indexOf(state.authMode);
      let nextIdx = curIdx;
      if (e.key === 'ArrowRight') nextIdx = (curIdx + 1) % AUTH_MODES.length;
      else if (e.key === 'ArrowLeft') nextIdx = (curIdx - 1 + AUTH_MODES.length) % AUTH_MODES.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = AUTH_MODES.length - 1;
      const nextMode = AUTH_MODES[nextIdx];
      switchAuthMode(nextMode, { focusFirst: false });
      $(`auth-tab-${nextMode}`)?.focus();
    });

    // Clear inline form errors as soon as user starts editing (Modern Web Guidance)
    ['login-form', 'signup-form', 'forgot-request-form', 'forgot-reset-form'].forEach((fId) => {
      $(fId)?.addEventListener('input', (ev) => {
        ev.target.removeAttribute('aria-invalid');
        clearAllAuthErrors();
      });
    });

    // Sign Up: Dynamic Role Scope field visibility (expands role select to full width when no scope needed)
    const syncSignupRoleFields = () => {
      const role = $('signup-role')?.value || 'PARENT';
      const showStu = role === 'PARENT';
      const showCls = role === 'TEACHER';
      if ($('signup-student-field')) $('signup-student-field').hidden = !showStu;
      if ($('signup-class-field')) $('signup-class-field').hidden = !showCls;
      if ($('signup-role-grid')) $('signup-role-grid').classList.toggle('is-single', !showStu && !showCls);
    };
    $('signup-role')?.addEventListener('change', syncSignupRoleFields);
    syncSignupRoleFields();

    // Sign Up: Live 4-bar Security PIN / Password strength meter
    $('signup-pin')?.addEventListener('input', (e) => {
      const val = e.target.value;
      const meter = document.querySelector('#auth-panel-signup .pin-strength-meter');
      const hint = $('signup-strength-label');
      if (!meter || !hint) return;
      let score = 0;
      if (val.length >= 4) score = 1;
      if (val.length >= 6) score = 2;
      if (val.length >= 8 && /[A-Za-z]/.test(val) && /\d/.test(val)) score = 3;
      if (val.length >= 10 && /[A-Z]/.test(val) && /[a-z]/.test(val) && /\d/.test(val) && /[^A-Za-z0-9]/.test(val)) score = 4;
      if (val.length === 0) {
        delete meter.dataset.score;
        hint.textContent = 'Use at least 4 characters (letters, numbers & symbols recommended).';
      } else {
        meter.dataset.score = String(score);
        const labels = ['', 'Basic PIN (valid)', 'Fair strength', 'Strong password', 'Excellent security'];
        hint.textContent = labels[score];
      }
    });

    // 1. Auth: Sign In Submit
    $('login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = $('login-error');
      errBox.hidden = true;
      hideAuthStatusBanner();

      const usernameEl = $('login-username');
      const pinEl = $('login-pin');
      const username = usernameEl.value.trim();
      const pin = pinEl.value.trim();

      if (!username) {
        errBox.textContent = 'Please enter your username or registered email.';
        errBox.hidden = false;
        usernameEl.setAttribute('aria-invalid', 'true');
        usernameEl.focus();
        return;
      }
      if (!pin || pin.length < 4) {
        errBox.textContent = 'Please enter your Security PIN or password (at least 4 characters).';
        errBox.hidden = false;
        pinEl.setAttribute('aria-invalid', 'true');
        pinEl.focus();
        return;
      }

      const btn = $('login-submit-btn');
      setButtonBusy(btn, true, 'Signing in...');
      // Merged single round-trip: login + initial bootstrap payload
      const res = await apiCall('login', { username, pin, includeBootstrap: true });
      setButtonBusy(btn, false);

      if (!res || !res.success) {
        errBox.textContent = (res && res.error) || 'Sign in failed. Check your credentials.';
        errBox.hidden = false;
        pinEl.setAttribute('aria-invalid', 'true');
        pinEl.focus();
        return;
      }

      const rememberMe = $('login-remember') ? $('login-remember').checked : true;
      persistAuthSession(res.token, res.user, rememberMe);

      if (res.bootstrap && res.bootstrap.success && !res.bootstrap.notModified) {
        applyBootstrapData(res.bootstrap);
        if (res.bootstrap.syncVersion !== undefined) {
          setCachedSyncVersion(res.bootstrap.syncVersion);
        }
        localStorage.setItem(STORAGE_KEYS.BOOTSTRAP_CACHE, JSON.stringify(res.bootstrap));
      } else {
        await refreshBootstrap({ force: true });
      }
      state.currentView = 'dashboard';
      showAuthenticatedApp();
      showToast(`Welcome back, ${state.user.fullName.split(' (')[0]}`, 'success');
    });

    // 2. Auth: Sign Up Submit
    $('signup-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = $('signup-error');
      errBox.hidden = true;
      hideAuthStatusBanner();

      const fullNameEl = $('signup-fullname');
      const usernameEl = $('signup-username');
      const roleEl = $('signup-role');
      const studentEl = $('signup-student-id');
      const classEl = $('signup-assigned-class');
      const pinEl = $('signup-pin');

      const fullName = fullNameEl.value.trim();
      const username = usernameEl.value.trim().toLowerCase();
      const role = roleEl.value;
      const email = username.includes('@') ? username : '';
      const pin = pinEl.value.trim();

      if (fullName.length < 2) {
        errBox.textContent = 'Please enter your full name.';
        errBox.hidden = false;
        fullNameEl.setAttribute('aria-invalid', 'true');
        fullNameEl.focus();
        return;
      }
      if (username.length < 3 || /\s/.test(username)) {
        errBox.textContent = 'Username or email must be at least 3 characters with no spaces.';
        errBox.hidden = false;
        usernameEl.setAttribute('aria-invalid', 'true');
        usernameEl.focus();
        return;
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errBox.textContent = 'Please enter a valid email address.';
        errBox.hidden = false;
        usernameEl.setAttribute('aria-invalid', 'true');
        usernameEl.focus();
        return;
      }
      if (pin.length < 4) {
        errBox.textContent = 'Security PIN / Password must be at least 4 characters.';
        errBox.hidden = false;
        pinEl.setAttribute('aria-invalid', 'true');
        pinEl.focus();
        return;
      }

      const btn = $('signup-submit-btn');
      setButtonBusy(btn, true, 'Creating account...');

      const res = await apiCall('register', {
        fullName,
        username,
        email,
        pin,
        role,
        linkedStudentId: role === 'PARENT' ? studentEl.value.trim() : '',
        assignedClass: role === 'TEACHER' ? classEl.value : 'ALL'
      });

      setButtonBusy(btn, false);

      if (!res || !res.success) {
        errBox.textContent = (res && res.error) || 'Registration failed.';
        errBox.hidden = false;
        return;
      }

      persistAuthSession(res.token, res.user, true);
      $('signup-form').reset();
      syncSignupRoleFields();

      await refreshBootstrap();
      state.currentView = 'dashboard';
      showAuthenticatedApp();
      showToast(
        res.localFallback
          ? `Welcome, ${state.user.fullName}! (Redeploy Code.gs to sync new signups to Sheets)`
          : `Account created! Welcome, ${state.user.fullName}`,
        'success'
      );
    });

    // 3. Auth: Forgot Password — Step 1 (Request OTP)
    $('forgot-request-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = $('forgot-req-error');
      errBox.hidden = true;
      hideAuthStatusBanner();

      const idEl = $('forgot-username');
      const identifier = idEl.value.trim();
      if (!identifier) {
        errBox.textContent = 'Please enter your username, registered email, or phone number.';
        errBox.hidden = false;
        idEl.setAttribute('aria-invalid', 'true');
        idEl.focus();
        return;
      }

      const btn = $('forgot-req-submit-btn');
      setButtonBusy(btn, true, 'Verifying account...');
      const res = await apiCall('request_password_reset', { identifier });
      setButtonBusy(btn, false);

      if (!res || !res.success) {
        errBox.textContent = (res && res.error) || 'Unable to verify account.';
        errBox.hidden = false;
        idEl.setAttribute('aria-invalid', 'true');
        idEl.focus();
        return;
      }

      state.resetIdentifier = res.username || identifier;
      state.demoResetOtp = res.demoOtp || '';

      $('forgot-dispatch-title').textContent = res.emailSent
        ? `Code sent to ${res.maskedTarget}`
        : `Account verified (${res.maskedTarget})`;
      $('forgot-dispatch-sub').textContent = res.emailSent
        ? 'Check your inbox for the 6-digit verification code (valid for 10 mins).'
        : 'Use the 6-digit portal verification code to set your new PIN or password.';

      const demoBtn = $('btn-fill-demo-otp');
      if (state.demoResetOtp && demoBtn) {
        $('demo-otp-code').textContent = state.demoResetOtp;
        demoBtn.hidden = false;
      } else if (demoBtn) {
        demoBtn.hidden = true;
      }

      $('forgot-otp').value = '';
      $('forgot-new-pin').value = '';
      setForgotStep(2);
      $('forgot-otp').focus();
      announce(res.message || 'Verification code generated.');
    });

    // 1-Click Auto-Fill Demo OTP
    $('btn-fill-demo-otp')?.addEventListener('click', () => {
      if (!state.demoResetOtp) return;
      $('forgot-otp').value = state.demoResetOtp;
      $('forgot-reset-error').hidden = true;
      $('forgot-new-pin').focus();
    });

    // Return to Forgot Password Step 1
    $('btn-forgot-back-step1')?.addEventListener('click', () => {
      state.demoResetOtp = '';
      state.resetIdentifier = '';
      clearAllAuthErrors();
      setForgotStep(1);
      $('forgot-username').focus();
    });

    // 4. Auth: Forgot Password — Step 2 (Confirm OTP & Reset PIN/Password)
    $('forgot-reset-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = $('forgot-reset-error');
      errBox.hidden = true;

      const otpEl = $('forgot-otp');
      const newPinEl = $('forgot-new-pin');
      const otp = otpEl.value.trim();
      const newPin = newPinEl.value.trim();
      const identifier = state.resetIdentifier || $('forgot-username').value.trim();

      if (!/^\d{6}$/.test(otp)) {
        errBox.textContent = 'Please enter the 6-digit numeric verification code.';
        errBox.hidden = false;
        otpEl.setAttribute('aria-invalid', 'true');
        otpEl.focus();
        return;
      }
      if (newPin.length < 4) {
        errBox.textContent = 'New Security PIN / Password must be at least 4 characters.';
        errBox.hidden = false;
        newPinEl.setAttribute('aria-invalid', 'true');
        newPinEl.focus();
        return;
      }

      const btn = $('forgot-reset-submit-btn');
      setButtonBusy(btn, true, 'Updating password...');
      const res = await apiCall('confirm_password_reset', { identifier, otp, newPin });
      setButtonBusy(btn, false);

      if (!res || !res.success) {
        errBox.textContent = (res && res.error) || 'Password reset failed.';
        errBox.hidden = false;
        return;
      }

      const resolvedUsername = res.username || identifier;
      state.demoResetOtp = '';
      state.resetIdentifier = '';
      $('forgot-reset-form').reset();
      $('forgot-request-form').reset();
      setForgotStep(1);

      $('login-username').value = resolvedUsername;
      $('login-pin').value = '';
      showAuthStatusBanner(res.message || 'Security PIN / Password updated! Sign in below with your new credentials.');
      switchAuthMode('signin', { keepStatus: true, focusFirst: false });
      $('login-pin').focus();
      showToast('Credentials updated successfully!', 'success');
    });

    // Header / Sidebar Actions
    $('btn-popover-logout').addEventListener('click', handleLogout);
    $('btn-mobile-logout').addEventListener('click', handleLogout);
    $('btn-popover-sync').addEventListener('click', async () => {
      await flushOfflineQueue();
      await refreshBootstrap();
      renderCurrentView();
      showToast('Data refreshed.', 'success');
    });
    $('btn-header-notices').addEventListener('click', () => navigateTo('notices'));
    $('btn-header-refresh').addEventListener('click', async () => {
      await refreshBootstrap();
      renderCurrentView();
      showToast('Synced latest records.', 'info');
    });

    // Global Search
    $('global-search-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const q = $('global-search-input').value.trim();
      if (!q) return;
      if (canAccessView(state.user.role, 'students')) {
        navigateTo('students');
        $('students-search').value = q;
        renderStudentsView();
      } else {
        navigateTo('notices');
      }
    });

    // Dashboard Routine dropdowns
    ['dash-routine-day', 'dash-routine-class', 'dash-routine-section'].forEach((id) => {
      $(id).addEventListener('change', renderDashboardRoutine);
    });
    $('dash-perf-filter').addEventListener('change', renderBestPerformers);

    // Students View Controls
    $('btn-add-student').addEventListener('click', () => openStudentModal());
    $('btn-export-students').addEventListener('click', () => {
      const headers = ['StudentID', 'AdmissionNo', 'FullName', 'Class', 'Section', 'RollNo', 'ParentName', 'Phone', 'TotalAnnualFee', 'BalanceDue', 'Status'];
      const rows = state.students.map((s) => headers.map((h) => s[h] ?? ''));
      downloadCSV(`students-${todayYMD()}.csv`, headers, rows);
    });
    ['students-search', 'students-filter-class', 'students-filter-status'].forEach((id) => {
      $(id).addEventListener('input', renderStudentsView);
      $(id).addEventListener('change', renderStudentsView);
    });

    $('student-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const student = Object.fromEntries(fd.entries());
      const res = await apiCall('save_student', { student });
      if (res.success) {
        $('modal-student').close();
        if (res.welcomeEmail && res.welcomeEmail.sent) {
          showToast(`Student saved. Welcome email sent to ${res.welcomeEmail.recipient}.`, 'success');
        } else if (res.welcomeEmail && student.Email && !student.StudentID) {
          showToast(`Student saved. Email skipped: ${res.welcomeEmail.reason || 'unavailable'}.`, 'info');
        } else {
          showToast('Student record saved.', 'success');
        }
        await refreshBootstrap({ force: true });
        renderStudentsView();
      } else showToast(res.error || 'Failed to save student.', 'error');
    });

    // Academic Year Promotion / Rollover Controls
    if ($('btn-open-promote')) {
      $('btn-open-promote').addEventListener('click', () => {
        if ($('promote-academic-year') && state.settings.session) {
          $('promote-academic-year').value = state.settings.session;
        }
        $('modal-promote-class').showModal();
      });
    }
    if ($('promote-class-form')) {
      $('promote-class-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const payload = {
          fromClass: fd.get('fromClass'),
          fromSection: fd.get('fromSection'),
          toClass: fd.get('toClass'),
          toSection: fd.get('toSection'),
          academicYear: fd.get('academicYear'),
          updateFees: Boolean(fd.get('updateFees')),
          renumberRolls: Boolean(fd.get('renumberRolls'))
        };
        const btn = $('btn-submit-promote');
        if (btn) btn.disabled = true;
        const res = await apiCall('promote_class', payload);
        if (btn) btn.disabled = false;
        if (res && res.success) {
          $('modal-promote-class').close();
          showToast(res.message || 'Class promoted and archived.', 'success');
          await refreshBootstrap({ force: true });
          renderStudentsView();
        } else {
          showToast((res && res.error) || 'Class promotion failed.', 'error');
        }
      });
    }

    // One-click Salted SHA-256 PIN Hash Migration (Admin)
    if ($('btn-migrate-hashes')) {
      $('btn-migrate-hashes').addEventListener('click', async () => {
        const res = await apiCall('migrate_pin_hashes');
        if (res && res.success) {
          showToast(res.message || 'PIN hash migration complete.', 'success');
        } else {
          showToast((res && res.error) || 'Migration failed.', 'error');
        }
      });
    }

    // Attendance Controls
    $('btn-load-attendance').addEventListener('click', loadAttendanceSheet);
    ['att-date', 'att-class', 'att-section'].forEach((id) => $(id).addEventListener('change', loadAttendanceSheet));
    $('btn-mark-all-present').addEventListener('click', () => {
      Object.values(state.attendanceDraft).forEach((d) => { d.status = 'PRESENT'; });
      loadAttendanceSheetAndPreservePresent();
    });

    function loadAttendanceSheetAndPreservePresent() {
      document.querySelectorAll('.att-toggle-group').forEach((grp) => {
        grp.querySelectorAll('.att-pill-btn').forEach((btn) => {
          btn.classList.toggle('is-selected', btn.dataset.status === 'PRESENT');
        });
      });
      updateAttendanceLiveCounts();
    }

    $('btn-save-attendance').addEventListener('click', async () => {
      const records = Object.values(state.attendanceDraft);
      if (records.length === 0) return showToast('No students loaded to save.', 'error');
      const attDate = $('att-date').value || todayYMD();
      const cls = $('att-class').value;
      const sec = $('att-section').value;
      const payload = { date: attDate, className: cls, section: sec, records };

      // Optimistic UI: update local state and cache immediately (0ms feedback)
      const prevAttendance = state.attendance.slice();
      const remaining = state.attendance.filter(
        (a) => !(a.Date === attDate && a.Class === cls && a.Section === sec)
      );
      const optimisticRows = records.map((r) => ({
        Date: attDate,
        Class: cls,
        Section: sec,
        StudentID: r.studentId,
        StudentName: r.studentName,
        Status: r.status,
        Remarks: r.remarks || '',
        MarkedBy: state.user ? state.user.fullName : ''
      }));
      state.attendance = [...remaining, ...optimisticRows];
      updateSyncIndicators();
      showToast('Attendance updated.', 'success');

      const res = await apiCall('save_attendance', payload, { queueIfOffline: true });
      if (res.success) {
        if (res.queued) {
          showToast(res.message || 'Saved offline — queued for sync.', 'info');
        }
      } else {
        state.attendance = prevAttendance;
        showToast(res.error || 'Failed to save attendance. Reverted changes.', 'error');
      }
    });

    $('parent-att-month').addEventListener('change', renderParentAttendance);

    // Fees Controls
    $('btn-open-collect-fee').addEventListener('click', () => openCollectFeeModal());
    $('btn-export-fees').addEventListener('click', () => {
      const headers = ['ReceiptNo', 'Date', 'StudentID', 'StudentName', 'ClassSection', 'FeeHead', 'AmountPaid', 'Discount', 'PaymentMode', 'ReferenceNo', 'BalanceAfter', 'CollectedBy'];
      const rows = state.fees.map((f) => headers.map((h) => f[h] ?? ''));
      downloadCSV(`fee-receipts-${todayYMD()}.csv`, headers, rows);
    });
    $('fees-student-search').addEventListener('input', renderFeesLedgerTable);
    $('fees-mode-filter').addEventListener('change', renderReceiptsTable);
    $('fee-student-select').addEventListener('change', updateCollectFeePreview);
    $('fee-amount').addEventListener('input', updateCollectFeePreview);
    $('fee-discount').addEventListener('input', updateCollectFeePreview);

    $('collect-fee-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const data = Object.fromEntries(fd.entries());
      const res = await apiCall('collect_fee', data);
      if (res.success) {
        $('modal-collect-fee').close();
        showToast(`Receipt ${res.receipt.ReceiptNo} generated!`, 'success');
        await refreshBootstrap();
        renderFeesView();
        printFeeReceipt(res.receipt.ReceiptNo);
      } else showToast(res.error || 'Failed to collect fee.', 'error');
    });

    // Exams Controls
    ['exam-name-select', 'exam-class-select', 'exam-section-select', 'exam-subject-select', 'exam-max-marks'].forEach((id) => {
      $(id).addEventListener('change', loadMarksEntrySheet);
    });
    $('btn-save-marks').addEventListener('click', async () => {
      const marks = Object.values(state.marksDraft).filter((m) => m.obtainedMarks !== '');
      if (marks.length === 0) return showToast('Enter marks for at least one student.', 'error');
      const payload = {
        examName: $('exam-name-select').value,
        academicYear: state.settings.session || '2026-27',
        className: $('exam-class-select').value,
        section: $('exam-section-select').value,
        subject: $('exam-subject-select').value,
        maxMarks: Number($('exam-max-marks').value) || 100,
        marks
      };
      const res = await apiCall('save_exam_marks', payload, { queueIfOffline: true });
      if (res.success) {
        showToast(res.message || 'Exam marks saved.', res.queued ? 'info' : 'success');
        if (!res.queued) await refreshBootstrap();
      } else showToast(res.error || 'Failed to save marks.', 'error');
    });
    $('btn-parent-print-report').addEventListener('click', () => {
      if (state.user?.linkedStudentId) printReportCard(state.user.linkedStudentId);
    });

    // Timetable Controls
    ['tt-class-select', 'tt-section-select'].forEach((id) => $(id).addEventListener('change', renderTimetableView));
    $('btn-toggle-my-schedule').addEventListener('click', () => {
      state.teacherMyScheduleOnly = !state.teacherMyScheduleOnly;
      renderTimetableView();
    });
    $('btn-print-timetable').addEventListener('click', printClassTimetable);
    $('btn-add-slot').addEventListener('click', () => openTimetableModal());
    $('timetable-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const slot = Object.fromEntries(fd.entries());
      const res = await apiCall('save_timetable', { slot });
      if (res.success) {
        $('modal-timetable').close();
        showToast('Timetable slot saved.', 'success');
        await refreshBootstrap();
        renderTimetableView();
      } else showToast(res.error || 'Failed to save slot.', 'error');
    });
    $('btn-delete-tt-slot').addEventListener('click', async () => {
      const slotId = $('tt-slot-id').value;
      if (!slotId) return;
      const res = await apiCall('delete_timetable_slot', { slotId });
      if (res.success) {
        $('modal-timetable').close();
        showToast('Slot deleted.', 'success');
        await refreshBootstrap();
        renderTimetableView();
      } else showToast(res.error || 'Delete failed.', 'error');
    });

    // Notices Controls
    ['notices-filter-priority', 'notices-filter-audience'].forEach((id) => $(id).addEventListener('change', renderNoticesView));
    $('btn-add-notice').addEventListener('click', () => {
      $('notice-form').reset();
      if (state.user.role === 'TEACHER' && state.user.assignedClass && state.user.assignedClass !== 'ALL') {
        $('notice-class').value = state.user.assignedClass;
        $('notice-class').disabled = true;
      } else {
        $('notice-class').disabled = false;
      }
      $('modal-notice').showModal();
    });
    $('notice-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const notice = Object.fromEntries(fd.entries());
      if ($('notice-class').disabled) notice.TargetClass = $('notice-class').value;
      const res = await apiCall('save_notice', { notice }, { queueIfOffline: true });
      if (res.success) {
        $('modal-notice').close();
        if (res.queued) {
          showToast('Notice queued offline.', 'info');
        } else if (res.emailDispatch && res.emailDispatch.sentCount > 0) {
          showToast(`Notice published and emailed to ${res.emailDispatch.sentCount} recipient(s).`, 'success');
        } else if (res.emailDispatch && (notice.Priority === 'HIGH' || notice.Priority === 'URGENT') && res.emailDispatch.skippedReason) {
          showToast(`Notice published. Email note: ${res.emailDispatch.skippedReason}`, 'info');
        } else {
          showToast('Notice published!', 'success');
        }
        if (!res.queued) await refreshBootstrap({ force: true });
        renderNoticesView();
      } else showToast(res.error || 'Failed to publish notice.', 'error');
    });

    // Users & Audit Logs Controls
    $('tab-users-btn').addEventListener('click', () => {
      $('tab-users-btn').classList.add('active');
      $('tab-audit-btn').classList.remove('active');
      $('tab-users-btn').setAttribute('aria-selected', 'true');
      $('tab-audit-btn').setAttribute('aria-selected', 'false');
      $('panel-users-list').hidden = false;
      $('panel-audit-logs').hidden = true;
    });
    $('tab-audit-btn').addEventListener('click', () => {
      $('tab-audit-btn').classList.add('active');
      $('tab-users-btn').classList.remove('active');
      $('tab-audit-btn').setAttribute('aria-selected', 'true');
      $('tab-users-btn').setAttribute('aria-selected', 'false');
      $('panel-audit-logs').hidden = false;
      $('panel-users-list').hidden = true;
    });
    $('btn-add-user').addEventListener('click', () => openUserModal());
    $('btn-refresh-audit').addEventListener('click', renderUsersView);
    $('audit-search').addEventListener('input', renderAuditLogsTable);
    $('user-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const user = Object.fromEntries(fd.entries());
      const res = await apiCall('save_user', { user });
      if (res.success) {
        $('modal-user').close();
        showToast('User account saved.', 'success');
        renderUsersView();
      } else showToast(res.error || 'Failed to save user.', 'error');
    });

    // Settings & DB Controls
    $('settings-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const settings = Object.fromEntries(fd.entries());
      const res = await apiCall('save_settings', { settings });
      if (res.success) {
        showToast('School settings saved.', 'success');
        await refreshBootstrap();
        showAuthenticatedApp();
      } else showToast(res.error || 'Save failed.', 'error');
    });

    $('btn-save-fee-structure').addEventListener('click', async () => {
      const updated = [];
      document.querySelectorAll('#fee-structure-tbody tr').forEach((tr) => {
        const idx = Number(tr.dataset.fsIdx);
        const cls = state.feeStructure[idx]?.Class;
        const getV = (f) => Number(tr.querySelector(`[data-fs-field="${f}"]`).value) || 0;
        const t = getV('TuitionFee'), ex = getV('ExamFee'), trn = getV('TransportFee'), lb = getV('LabFee');
        updated.push({ Class: cls, TuitionFee: t, ExamFee: ex, TransportFee: trn, LabFee: lb, TotalAnnualFee: t + ex + trn + lb });
      });
      const res = await apiCall('save_fee_structure', { feeStructure: updated });
      if (res.success) {
        showToast('Fee structure updated.', 'success');
        await refreshBootstrap();
      } else showToast(res.error || 'Failed to save fee structure.', 'error');
    });

    $('btn-settings-save-url').addEventListener('click', async () => {
      const url = $('set-gas-url').value.trim();
      state.gasUrl = url;
      localStorage.setItem(STORAGE_KEYS.GAS_URL, url);
      updateSyncIndicators();
      await refreshAdminDbHealth();
      if (!url) return showToast('Switched to Local Sandbox Mode.', 'info');
      const ping = await apiCall('ping');
      showToast(ping?.success ? 'Apps Script API connected!' : `Connection error: ${ping?.error}`, ping?.success ? 'success' : 'error');
    });

    $('btn-settings-setup-db').addEventListener('click', async () => {
      const url = $('set-gas-url').value.trim();
      if (url !== state.gasUrl) {
        state.gasUrl = url;
        localStorage.setItem(STORAGE_KEYS.GAS_URL, url);
        updateSyncIndicators();
      }
      if (state.gasUrl && String(state.token).startsWith('SANDBOX-')) {
        showToast('Sign out and sign in with your live Admin account (admin / 1234) to run live Sheet Setup.', 'error');
        return;
      }
      const btn = $('btn-settings-setup-db');
      setButtonBusy(btn, true, 'Initializing 10 Sheets...');
      const res = await apiCall('setup');
      setButtonBusy(btn, false);
      if (res && res.success) {
        showToast(res.message || 'All 10 Sheets initialized and verified!', 'success');
        await refreshBootstrap();
        await refreshAdminDbHealth();
        renderSettingsView();
      } else {
        showToast(res?.error || 'Setup failed.', 'error');
      }
    });

    $('btn-settings-restore-url')?.addEventListener('click', async () => {
      $('set-gas-url').value = DEFAULT_GAS_URL;
      state.gasUrl = DEFAULT_GAS_URL;
      localStorage.setItem(STORAGE_KEYS.GAS_URL, DEFAULT_GAS_URL);
      updateSyncIndicators();
      await refreshAdminDbHealth();
      showToast('Restored default Google Apps Script Live URL.', 'success');
    });

    $('btn-settings-use-sandbox')?.addEventListener('click', async () => {
      $('set-gas-url').value = '';
      state.gasUrl = '';
      localStorage.setItem(STORAGE_KEYS.GAS_URL, '');
      updateSyncIndicators();
      await refreshAdminDbHealth();
      showToast('Switched to Local Sandbox Mode.', 'info');
    });

    $('btn-settings-sync-queue').addEventListener('click', flushOfflineQueue);

    $('btn-settings-reset-demo').addEventListener('click', () => {
      askConfirm('Reset Demo Database', 'This will reset all 10 sheets to fresh demo data. Continue?', async () => {
        const res = await apiCall('reset_demo_data');
        if (res.success) {
          showToast('Demo data reset successfully.', 'success');
          await refreshBootstrap();
          renderCurrentView();
        } else showToast(res.error || 'Reset failed.', 'error');
      });
    });

    // Confirmation Dialog Accept
    $('confirm-accept-btn').addEventListener('click', async () => {
      $('modal-confirm').close();
      if (typeof state.confirmCallback === 'function') {
        const cb = state.confirmCallback;
        state.confirmCallback = null;
        await cb();
      }
    });

    // Print Preview Trigger
    $('btn-trigger-print').addEventListener('click', () => {
      window.print();
    });
  }

  /* ========================================================================
   * Auto-Fetching Live Campus Hero Widget (Time, Date, Location & Weather)
   * ======================================================================== */
  const WEATHER_ICONS = {
    sun: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="2.1"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.4M12 19.6V22M4.93 4.93l1.7 1.7M17.37 17.37l1.7 1.7M2 12h2.4M19.6 12H22M4.93 19.07l1.7-1.7M17.37 6.63l1.7-1.7" stroke-linecap="round"/></svg>',
    moon: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#4f46e5" stroke-width="2.1"><path d="M21 12.8A9 9 0 1111.2 3 7 7 0 0021 12.8z" stroke-linejoin="round"/></svg>',
    partly: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="2"><path d="M12 2v2M5.6 5.6l1.4 1.4M2 12h2M17.5 19H9a4 4 0 11.8-7.92A5 5 0 0119.5 13a3 3 0 01-2 6z" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    cloud: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2"><path d="M17.5 19H7a4.5 4.5 0 01-.9-8.91A6 6 0 0118 11a4 4 0 01-.5 8z" stroke-linejoin="round"/></svg>',
    rain: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#0284c7" stroke-width="2"><path d="M16 13V5a4 4 0 00-8 0v1a4 4 0 000 8h9a3 3 0 00-1-5.8z"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3" stroke-linecap="round"/></svg>',
    storm: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="2"><path d="M19 16.9A5 5 0 0018 7h-1.26a8 8 0 10-11.62 9"/><path d="M13 11l-4 6h6l-4 6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  function decodeWmoWeather(code, isDay = 1) {
    const c = Number(code);
    if (c === 0) return { label: isDay ? 'Sunny' : 'Clear', icon: isDay ? 'sun' : 'moon' };
    if (c === 1) return { label: isDay ? 'Mostly Sunny' : 'Mostly Clear', icon: isDay ? 'sun' : 'moon' };
    if (c === 2) return { label: 'Partly Cloudy', icon: isDay ? 'partly' : 'cloud' };
    if (c === 3) return { label: 'Cloudy', icon: 'cloud' };
    if (c === 45 || c === 48) return { label: 'Misty', icon: 'cloud' };
    if (c >= 51 && c <= 57) return { label: 'Drizzle', icon: 'rain' };
    if ((c >= 61 && c <= 67) || (c >= 80 && c <= 82)) return { label: 'Rainy', icon: 'rain' };
    if ((c >= 71 && c <= 77) || c === 85 || c === 86) return { label: 'Snow', icon: 'cloud' };
    if (c >= 95) return { label: 'Stormy', icon: 'storm' };
    return { label: isDay ? 'Sunny' : 'Clear', icon: isDay ? 'sun' : 'moon' };
  }

  function renderHeroWeatherUI(data) {
    const iconEl = $('hero-weather-icon');
    const textEl = $('hero-weather-text');
    if (!textEl) return;
    if (iconEl && WEATHER_ICONS[data.icon]) {
      setHtml(iconEl, WEATHER_ICONS[data.icon]);
    }
    textEl.textContent = `${data.tempC}°C ${data.condition} • ${data.city}`;
  }

  async function fetchWithTimeout(url, timeoutMs = 4500) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: ctrl.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  async function resolveUserLocation(forceGps = false) {
    // 1. Use browser Geolocation if explicitly requested or already granted
    let canUseGps = forceGps;
    if (!canUseGps && navigator.permissions && navigator.geolocation) {
      try {
        const perm = await navigator.permissions.query({ name: 'geolocation' });
        if (perm.state === 'granted') canUseGps = true;
      } catch {
        // Ignore permissions query errors
      }
    }

    if (canUseGps && navigator.geolocation) {
      try {
        const pos = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: false,
            timeout: 5000,
            maximumAge: 300000
          });
        });
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        let city = 'Local Campus';
        try {
          const rev = await fetchWithTimeout(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`,
            3500
          );
          city = rev.city || rev.locality || rev.principalSubdivision || city;
        } catch {
          // Keep coordinates even if reverse-geocode is offline
        }
        return { lat, lon, city };
      } catch {
        if (forceGps) {
          showToast('GPS location permission declined — using network location.', 'info');
        }
      }
    }

    // 2. Automatic zero-prompt IP Geolocation cascade
    const ipProviders = [
      async () => {
        const d = await fetchWithTimeout('https://ipwho.is/', 3800);
        if (d && d.success !== false && d.latitude && d.longitude) {
          return { lat: Number(d.latitude), lon: Number(d.longitude), city: d.city || d.region || 'Campus' };
        }
        throw new Error('ipwho unavailable');
      },
      async () => {
        const d = await fetchWithTimeout('https://get.geojs.io/v1/ip/geo.json', 3800);
        if (d && d.latitude && d.longitude) {
          return { lat: Number(d.latitude), lon: Number(d.longitude), city: d.city || d.region || 'Campus' };
        }
        throw new Error('geojs unavailable');
      },
      async () => {
        const d = await fetchWithTimeout('https://ipapi.co/json/', 3800);
        if (d && d.latitude && d.longitude) {
          return { lat: Number(d.latitude), lon: Number(d.longitude), city: d.city || d.region || 'Campus' };
        }
        throw new Error('ipapi unavailable');
      }
    ];

    for (const provider of ipProviders) {
      try {
        const loc = await provider();
        if (loc && !Number.isNaN(loc.lat) && !Number.isNaN(loc.lon)) return loc;
      } catch {
        // Try next provider
      }
    }

    // 3. Fallback to St. Xavier's default campus coordinates (Bhubaneswar)
    return { lat: 20.2961, lon: 85.8245, city: 'Bhubaneswar' };
  }

  async function syncHeroLocationAndWeather(options = {}) {
    const { forceRefresh = false, forceGps = false } = options;
    const CACHE_KEY = 'erp_live_weather_v1';

    if (!forceRefresh && !forceGps) {
      const cached = safeJsonParse(sessionStorage.getItem(CACHE_KEY), null);
      if (cached && cached.fetchedAt && Date.now() - cached.fetchedAt < 10 * 60 * 1000) {
        renderHeroWeatherUI(cached);
        return;
      }
    }

    const textEl = $('hero-weather-text');
    if (textEl && forceGps) textEl.textContent = 'Locating campus...';

    const loc = await resolveUserLocation(forceGps);
    try {
      const wx = await fetchWithTimeout(
        `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}&current=temperature_2m,weather_code,is_day&timezone=auto`,
        4500
      );
      const cur = wx && wx.current ? wx.current : null;
      if (cur && cur.temperature_2m !== undefined) {
        const decoded = decodeWmoWeather(cur.weather_code, cur.is_day);
        const payload = {
          tempC: Math.round(Number(cur.temperature_2m)),
          condition: decoded.label,
          icon: decoded.icon,
          city: loc.city || 'Bhubaneswar',
          fetchedAt: Date.now()
        };
        sessionStorage.setItem(CACHE_KEY, JSON.stringify(payload));
        renderHeroWeatherUI(payload);
        if (forceGps) showToast(`Updated weather for ${payload.city} (${payload.tempC}°C ${payload.condition})`, 'success');
        return;
      }
    } catch {
      // Offline fallback
    }

    const hour = new Date().getHours();
    const isDay = hour >= 6 && hour < 18 ? 1 : 0;
    renderHeroWeatherUI({
      tempC: isDay ? 27 : 22,
      condition: isDay ? 'Sunny' : 'Clear',
      icon: isDay ? 'sun' : 'moon',
      city: loc.city || 'Bhubaneswar'
    });
  }

  function initLiveCampusHeroWidget() {
    const timeEl = $('hero-live-time');
    const dateEl = $('hero-live-date');
    if (!timeEl || !dateEl) return;

    const dateFmt = new Intl.DateTimeFormat('en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

    const updateClock = () => {
      const now = new Date();
      timeEl.textContent = now.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      }).toUpperCase();

      const parts = dateFmt.formatToParts(now);
      const getPart = (type) => parts.find((p) => p.type === type)?.value || '';
      dateEl.textContent = `${getPart('weekday')}, ${getPart('day')} ${getPart('month')} ${getPart('year')}`;
    };

    updateClock();
    setInterval(updateClock, 1000);

    // Auto-fetch location & live weather immediately, and refresh every 10 minutes
    syncHeroLocationAndWeather();
    setInterval(() => syncHeroLocationAndWeather({ forceRefresh: true }), 10 * 60 * 1000);

    $('hero-live-weather-card')?.addEventListener('click', () => {
      syncHeroLocationAndWeather({ forceRefresh: true, forceGps: true });
    });
  }

  /* ========================================================================
   * PWA Registration, Install Prompt & iOS Safari Fallback
   * ======================================================================== */
  function isStandaloneMode() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }

  function isIosSafari() {
    const ua = navigator.userAgent || '';
    const isIos = /iPad|iPhone|iPod/.test(ua) && !window.MSStream;
    const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
    return isIos && isSafari;
  }

  function setInstallButtonsVisible(visible) {
    document.querySelectorAll('[data-pwa-install]').forEach((btn) => {
      btn.hidden = !visible;
    });
  }

  function initPWA() {
    // Register service worker safely only on http/https protocols
    if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
    }

    if (isStandaloneMode()) {
      setInstallButtonsVisible(false);
      return;
    }

    if (isIosSafari()) {
      setInstallButtonsVisible(true);
    }

    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      deferredInstallPrompt = event;
      setInstallButtonsVisible(true);
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      setInstallButtonsVisible(false);
      showToast('App installed on your device.', 'success');
    });

    document.querySelectorAll('[data-pwa-install]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (deferredInstallPrompt) {
          deferredInstallPrompt.prompt();
          const choice = await deferredInstallPrompt.userChoice;
          if (choice && choice.outcome === 'accepted') {
            setInstallButtonsVisible(false);
          }
          deferredInstallPrompt = null;
        } else if (isIosSafari()) {
          const iosModal = $('modal-ios-install');
          if (iosModal && typeof iosModal.showModal === 'function') {
            iosModal.showModal();
          }
        }
      });
    });

    document.querySelectorAll('[data-close-ios-install]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const iosModal = $('modal-ios-install');
        if (iosModal && iosModal.open) iosModal.close();
      });
    });
  }

  function initBottomNavBar() {
    const bar = $('mobile-bottom-nav');
    if (!bar) return;
    bar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-nav]');
      if (!btn) return;
      navigateTo(btn.dataset.nav);
      bar.querySelectorAll('.bottom-nav-btn').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.nav === btn.dataset.nav);
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    initLiveCampusHeroWidget();
    initPWA();
    initBottomNavBar();
    // Pre-warm Apps Script backend in the background before user clicks Sign In
    fireHealthWarmupPing();
    checkInitialState();
  });
})();
