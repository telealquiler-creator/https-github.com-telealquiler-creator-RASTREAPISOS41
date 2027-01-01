import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePurchaseCostsEstimate,
  calculateRentalMoveInEstimate,
  createCustomProcedure,
  createProcedureFromTemplate,
  PROCEDURE_TEMPLATES,
} from './realEstateProcedures.ts';
import { computeAccountStats } from './accountStats.ts';
import { createSupportTicket, mergeSupportTickets } from './supportTickets.ts';
import {
  canAccessRealEstateConfigTab,
  createDefaultProfileExtras,
  getProfileExtrasStorageKey,
  joinFullName,
  splitFullName,
} from './profilePreferences.ts';

test('calculateRentalMoveInEstimate computes move-in deposit totals accurately', () => {
  const res = calculateRentalMoveInEstimate({
    monthlyRent: 1000,
    depositMonths: 1,
    additionalGuaranteeMonths: 2,
  });
  assert.equal(res.firstMonth, 1000);
  assert.equal(res.legalDeposit, 1000);
  assert.equal(res.extraGuarantee, 2000);
  assert.equal(res.totalMoveIn, 4000);
});

test('calculatePurchaseCostsEstimate computes ITP and new-build VAT estimates', () => {
  const resale = calculatePurchaseCostsEstimate({ price: 200000, itpPct: 10 });
  assert.equal(resale.mainTax, 20000);
  assert.equal(resale.ajdTax, 0);
  assert.ok(resale.totalTaxesAndFees > 20000);
  assert.equal(resale.totalNeeded, 200000 + resale.totalTaxesAndFees);

  const newBuild = calculatePurchaseCostsEstimate({
    price: 200000,
    itpPct: 6,
    isNewBuild: true,
  });
  assert.equal(newBuild.mainTax, 20000);
  assert.equal(newBuild.ajdTax, 2400);
});

test('procedure builders initialize checklist steps and statuses cleanly', () => {
  const fromTpl = createProcedureFromTemplate(PROCEDURE_TEMPLATES[0], 'RP-0099');
  assert.equal(fromTpl.status, 'en-curso');
  assert.equal(fromTpl.listingRef, 'RP-0099');
  assert.ok(fromTpl.steps.length >= 3);
  assert.ok(fromTpl.steps.every((s) => s.done === false));

  const custom = createCustomProcedure({
    title: 'Revisar cláusula de mascotas',
    category: 'alquiler',
    notes: 'Preguntar al propietario',
  });
  assert.equal(custom.status, 'pendiente');
  assert.equal(custom.templateId, null);
});

test('computeAccountStats derives real funnel and WhatsApp/Telegram counts', () => {
  const stats = computeAccountStats({
    listings: [
      {
        id: 'l1',
        reference: 1,
        type: 'Piso',
        operation: 'Alquiler',
        availabilityLabel: 'Disponible',
        neighborhood: 'Ruzafa',
        price: 1000,
        city: 'València',
        province: 'Valencia',
        areaSqm: 80,
        rooms: 2,
        bathrooms: 1,
        hasElevator: true,
        isFurnished: true,
        publishedDate: '01/01/2026',
        daysAgo: 1,
        phoneMasked: '6**',
        phoneFull: '612345678',
        street: 'Calle X',
        advertiserName: 'Ana',
        description: 'Desc',
      },
    ],
    accountData: {
      favorites: ['l1'],
      contacted: ['l1'],
      discarded: [],
      unavailable: [],
      rented: [],
      whatsappMessages: { l1: 'Hola Ana' },
    },
    chatLog: [
      {
        id: 'c1',
        listingId: 'l1',
        phoneDigits: '612345678',
        channel: 'telegram',
        message: 'Hola por Telegram',
        sentAt: '2026-12-30T10:00:00.000Z',
      },
    ],
    visitsCount: 1,
  });

  assert.equal(stats.favoritesCount, 1);
  assert.equal(stats.contactedCount, 1);
  assert.equal(stats.whatsappMessagesCount, 1);
  assert.equal(stats.telegramMessagesCount, 1);
  assert.equal(stats.totalMessagesSent, 2);
  assert.equal(stats.contactRatePct, 100);
  assert.equal(stats.visitRatePct, 100);
  assert.equal(stats.avgFavoritePrice, 1000);
  assert.equal(stats.avgFavoriteArea, 80);
});

test('mergeSupportTickets combines local tickets and Contactar messages without losing either', () => {
  const local = [
    createSupportTicket({
      subject: 'Incidencia en mapa',
      message: 'No carga un pin',
      category: 'soporte',
      priority: 'alta',
      existingCount: 0,
    }),
  ];
  const merged = mergeSupportTickets(local, [
    {
      id: 'sm1',
      subject: 'Duda factura',
      message: 'Quiero copia PDF',
      createdAt: '2026-12-29T12:00:00.000Z',
    },
  ]);
  assert.equal(merged.length, 2);
  assert.ok(merged.some((t) => t.source === 'ticket' && t.code === 'TK-0001'));
  assert.ok(merged.some((t) => t.source === 'contactar' && t.code === 'CT-0001'));
});

test('profilePreferences splits and joins names and initializes defaults cleanly', () => {
  assert.deepEqual(splitFullName('Jose Antonio'), {
    firstName: 'Jose Antonio',
    lastName: '',
  });
  assert.deepEqual(splitFullName('Jose Antonio Valls Serra'), {
    firstName: 'Jose Antonio',
    lastName: 'Valls Serra',
  });
  assert.deepEqual(splitFullName('  Lucía  '), {
    firstName: 'Lucía',
    lastName: '',
  });
  assert.equal(joinFullName(' Jose Antonio ', ' Valls Serra '), 'Jose Antonio Valls Serra');

  const defaults = createDefaultProfileExtras('Jose Antonio Valls', 'user@example.com');
  assert.equal(defaults.firstName, 'Jose Antonio');
  assert.equal(defaults.lastName, 'Valls');
  assert.equal(defaults.contactEmail, 'user@example.com');
  assert.equal(defaults.preferredChannel, 'whatsapp');
  assert.equal(defaults.nameVisibility, 'first-name');
  assert.equal(defaults.showPhoneToConfirmedContacts, true);
  assert.equal(defaults.showEmailInInquiries, false);
  assert.equal(defaults.notifyNewMessages, true);
  assert.equal(defaults.notifyFavoriteChanges, true);
  assert.equal(defaults.notifySavedSearches, true);
  assert.equal(defaults.notifyProceduresAndVisits, true);
  assert.equal(defaults.notifyAlertsByEmail, true);
  assert.equal(defaults.commRealEstateOffers, false);
  assert.equal(defaults.commExternalServices, false);
  assert.equal(defaults.notifyMarketingEmails, false);
  assert.equal(defaults.commPlatformRecommendations, true);
  assert.equal(defaults.commPersonalizedContent, true);
  assert.equal(defaults.commPlanAndStoreOffers, false);
  assert.equal(
    getProfileExtrasStorageKey(' User@Example.com '),
    'rastreapisos_profile_extras_v1:user@example.com'
  );
});

test('canAccessRealEstateConfigTab allows only inmobiliaria and admin/central roles', () => {
  assert.equal(canAccessRealEstateConfigTab('inmobiliaria', false), true);
  assert.equal(canAccessRealEstateConfigTab('central', false), true);
  assert.equal(canAccessRealEstateConfigTab('cliente', true), true);
  assert.equal(canAccessRealEstateConfigTab('cliente', false), false);
  assert.equal(canAccessRealEstateConfigTab('propietario', false), false);
  assert.equal(canAccessRealEstateConfigTab('captador', false), false);
  assert.equal(canAccessRealEstateConfigTab('verificador', false), false);
  assert.equal(canAccessRealEstateConfigTab('afiliado', false), false);
  assert.equal(canAccessRealEstateConfigTab('distribuidor', false), false);
  assert.equal(canAccessRealEstateConfigTab(undefined, false), false);
});
