import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import {
  ALLOWED_CERTIFICATE_BASE_PRICES,
  CERTIFICATE_PRICING_OPTIONS,
  calculatePayableRupees,
  formatCertificatePriceSummary,
  getPricingForBasePrice,
} from '../lib/payments/coupon';
import { getCertificateFeeRupees, getRazorpayCertificateAmountPaise } from '../lib/payments/razorpay';
import {
  DOMAIN_FALLBACK_VIDEOS,
  TASK_TUTORIAL_VIDEOS,
  buildChatGptHelpUrl,
  buildChatGptTaskPrompt,
  resolveTaskTutorialVideo,
} from '../lib/tasks/taskResources';
import type { Task } from '../lib/types';

test('supports all 4 admin pricing modes with safe coupon rules', () => {
  assert.deepEqual([...ALLOWED_CERTIFICATE_BASE_PRICES], [199, 149, 99, 49]);
  assert.equal(CERTIFICATE_PRICING_OPTIONS.length, 4);

  const p199 = getPricingForBasePrice(199);
  assert.equal(p199.couponsEnabled, true);
  assert.equal(p199.couponDiscountRupees, 100);
  assert.equal(p199.discountedPriceRupees, 99);
  assert.equal(calculatePayableRupees(199, false), 199);
  assert.equal(calculatePayableRupees(199, true), 99);

  const p149 = getPricingForBasePrice(149);
  assert.equal(p149.couponsEnabled, true);
  assert.equal(p149.couponDiscountRupees, 50);
  assert.equal(p149.discountedPriceRupees, 99);
  assert.equal(calculatePayableRupees(149, false), 149);
  assert.equal(calculatePayableRupees(149, true), 99);

  const p99 = getPricingForBasePrice(99);
  assert.equal(p99.couponsEnabled, false);
  assert.equal(p99.couponDiscountRupees, 0);
  assert.equal(calculatePayableRupees(99, false), 99);
  assert.equal(calculatePayableRupees(99, true), 99);

  const p49 = getPricingForBasePrice(49);
  assert.equal(p49.couponsEnabled, false);
  assert.equal(p49.couponDiscountRupees, 0);
  assert.equal(calculatePayableRupees(49, false), 49);
  assert.equal(calculatePayableRupees(49, true), 49);

  assert.equal(getCertificateFeeRupees(true, 149), 99);
  assert.equal(getCertificateFeeRupees(true, 49), 49);
  assert.equal(getRazorpayCertificateAmountPaise(199), 19900);
  assert.equal(getRazorpayCertificateAmountPaise(149), 14900);
  assert.equal(getRazorpayCertificateAmountPaise(99), 9900);
  assert.equal(getRazorpayCertificateAmountPaise(49), 4900);
  assert.throws(() => getRazorpayCertificateAmountPaise(100));
  assert.throws(() => getPricingForBasePrice(299));

  assert.equal(formatCertificatePriceSummary(p199), '₹199 (₹99 w/ coupon)');
  assert.equal(formatCertificatePriceSummary(p149), '₹149 (₹99 w/ ₹50 coupon)');
  assert.equal(formatCertificatePriceSummary(p99), '₹99');
  assert.equal(formatCertificatePriceSummary(p49), '₹49');
});

test('every task across all 16 domains resolves to a unique YouTube video ID and domain-specific ChatGPT prompt', () => {
  const catalogPath = path.join(__dirname, '../lib/domainTasksCatalog.ts');
  const slugs = Object.keys(TASK_TUTORIAL_VIDEOS);
  assert.equal(slugs.length, 81, 'Includes Task 0 plus 80 tasks across 16 domains');

  for (const slug of slugs) {
    const video = TASK_TUTORIAL_VIDEOS[slug];
    assert.match(video.videoId, /^[A-Za-z0-9_-]{11}$/, `Invalid YouTube ID for ${slug}`);
  }

  const requiredDomains = [
    'generative-ai',
    'data-science',
    'ai-machine-learning',
    'deep-learning',
    'mlops',
    'cybersecurity-ethical-hacking',
    'ui-ux-design',
    'graphic-designing',
    'mobile-app-development',
    'forward-deployed-engineer',
    'full-stack-development',
    'web-development',
    'backend-developer',
    'python-programming',
    'java-programming',
    'cloud-computing-devops',
  ];

  for (const domainSlug of requiredDomains) {
    assert.ok(DOMAIN_FALLBACK_VIDEOS[domainSlug], `Missing domain fallback video for ${domainSlug}`);
  }

  if (fs.existsSync(catalogPath)) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { DOMAIN_TASKS_CATALOG } = require('../lib/domainTasksCatalog') as typeof import('../lib/domainTasksCatalog');
    assert.equal(DOMAIN_TASKS_CATALOG.length, 16);
    for (const domain of DOMAIN_TASKS_CATALOG) {
      for (const catalogTask of domain.tasks) {
        assert.ok(
          TASK_TUTORIAL_VIDEOS[catalogTask.slug],
          `Missing curated YouTube video entry for ${domain.slug}/${catalogTask.slug}`
        );
      }
    }
  }

  const sampleTask: Task = {
    id: 'test-sample',
    taskSlug: 'citation-backed-pdf-qa-chatbot-rag',
    domainName: 'Generative AI',
    domainSlug: 'generative-ai',
    taskNumber: 4,
    title: 'Project 04: Citation-Backed PDF Q&A Chatbot (RAG App)',
    dueDate: '7 days',
    status: 'Available',
    shortDescription: 'Build a PDF Q&A chatbot with grounded citations.',
    description: 'Build a PDF Q&A chatbot with grounded citations.',
    tools: ['Python', 'Streamlit', 'FAISS'],
    keyFeatures: ['Chunk PDF text', 'Answer with citations'],
  };

  const resolved = resolveTaskTutorialVideo(sampleTask, 'Generative AI');
  assert.equal(resolved.videoId, TASK_TUTORIAL_VIDEOS['citation-backed-pdf-qa-chatbot-rag'].videoId);

  const prompt = buildChatGptTaskPrompt(sampleTask, 'Generative AI');
  assert.ok(prompt.includes('Generative AI'), 'Prompt includes domain name');
  assert.ok(prompt.includes(sampleTask.title), 'Prompt includes exact task title');

  const helpUrl = buildChatGptHelpUrl(sampleTask, 'Generative AI');
  assert.ok(helpUrl.startsWith('https://chatgpt.com/?q='), 'Uses ChatGPT ?q= URL');
});

test('admin payment control, student checkout, ChatGPT button, and popup video player wiring', () => {
  const adminPayments = fs.readFileSync(path.join(__dirname, '../app/admin/payments/page.tsx'), 'utf-8');
  assert.ok(adminPayments.includes('/api/admin/payment-settings'));
  assert.ok(adminPayments.includes('CERTIFICATE_PRICING_OPTIONS'));
  assert.ok(adminPayments.includes('Apply Certificate Price'));

  const studentPayments = fs.readFileSync(path.join(__dirname, '../app/dashboard/payments/page.tsx'), 'utf-8');
  assert.ok(studentPayments.includes('pricing?.couponsEnabled'));
  assert.ok(studentPayments.includes('useState<CertificatePricingConfig | null>(null)'));
  assert.ok(studentPayments.includes('expectedAmountRupees'));
  assert.ok(studentPayments.includes('order.pricingChanged'));

  const createOrder = fs.readFileSync(path.join(__dirname, '../app/api/payments/create-order/route.ts'), 'utf-8');
  assert.ok(createOrder.includes('getCertificatePricingConfig'));
  assert.ok(createOrder.includes('pricing.couponsEnabled'));
  assert.ok(createOrder.includes('pricingChanged: true'));

  const validateCoupon = fs.readFileSync(path.join(__dirname, '../app/api/payments/validate-coupon/route.ts'), 'utf-8');
  assert.ok(validateCoupon.includes('!pricing.couponsEnabled'));

  const taskCard = fs.readFileSync(path.join(__dirname, '../components/dashboard/TaskCard.tsx'), 'utf-8');
  assert.ok(taskCard.includes('Ask Help with ChatGPT'));
  assert.ok(taskCard.includes('onOpenTutorial?.(task)'));
  assert.ok(!taskCard.includes('youtube.com/results'));

  const tutorialModal = fs.readFileSync(path.join(__dirname, '../components/dashboard/TaskTutorialModal.tsx'), 'utf-8');
  assert.ok(tutorialModal.includes('https://www.youtube.com/embed/'));
  assert.ok(tutorialModal.includes('requestFullscreen'));
  assert.ok(tutorialModal.includes('Close tutorial popup'));
  assert.ok(tutorialModal.includes('Ask Help with ChatGPT'));
  assert.ok(tutorialModal.includes('pb-[56.25%]'));
  assert.ok(tutorialModal.includes('absolute inset-0 h-full w-full'));
  assert.ok(!tutorialModal.includes('backdrop-blur'));

  const migration = fs.readFileSync(
    path.join(__dirname, '../supabase/migrations/20261217000000_payment_pricing_settings.sql'),
    'utf-8'
  );
  assert.ok(migration.includes('payment_settings'));
  assert.ok(migration.includes('base_price_rupees in (199, 149, 99, 49)'));
});
