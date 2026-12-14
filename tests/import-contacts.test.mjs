import assert from "node:assert/strict";
import {
  analyzeImport,
  normalizeBrazilianPhone,
  parseContactsCsv,
  parseContactsVCard,
} from "../lib/import-contacts.ts";

// Normalização de telefone brasileiro
assert.equal(normalizeBrazilianPhone("+55 69 99999-0000"), "+5569999990000");
assert.equal(normalizeBrazilianPhone("(69) 99999-0000"), "+5569999990000");
assert.equal(normalizeBrazilianPhone("69 999990000"), "+5569999990000");
assert.equal(normalizeBrazilianPhone("5569999990000"), "+5569999990000");
assert.equal(normalizeBrazilianPhone("0 69 99999-0000"), "+5569999990000");
assert.equal(normalizeBrazilianPhone("+55 (11) 3456-7890"), "+551134567890");
assert.equal(normalizeBrazilianPhone("12345"), null);
assert.equal(normalizeBrazilianPhone(""), null);
assert.equal(normalizeBrazilianPhone("(69) 89999-0000"), null); // celular sem 9
assert.equal(normalizeBrazilianPhone("+1 415 555 0132"), null); // não-BR

// CSV simples com cabeçalho em português
const csv = [
  "nome,telefone,email",
  "Maria Silva,+55 69 99999-0000,maria@exemplo.com",
  '"Souza, João",(69) 98888-1111,',
  "Sem Telefone,,x@exemplo.com",
  "Número Ruim,123,",
].join("\n");
const parsedCsv = parseContactsCsv(csv);
assert.equal(parsedCsv.contacts.length, 2);
assert.equal(parsedCsv.contacts[0].phone, "+5569999990000");
assert.equal(parsedCsv.contacts[0].email, "maria@exemplo.com");
assert.equal(parsedCsv.contacts[1].name, "Souza, João");
assert.equal(parsedCsv.rejected.length, 2);

// CSV do Google Contatos (cabeçalhos em inglês, ponto e vírgula)
const googleCsv = [
  "First Name;Phone 1 - Value;E-mail 1 - Value",
  "Ana;(69) 97777-2222;ana@exemplo.com",
].join("\n");
const parsedGoogle = parseContactsCsv(googleCsv);
assert.equal(parsedGoogle.contacts.length, 1);
assert.equal(parsedGoogle.contacts[0].name, "Ana");
assert.equal(parsedGoogle.contacts[0].phone, "+5569977772222");

// vCard do Android/Google
const vcf = [
  "BEGIN:VCARD",
  "VERSION:3.0",
  "FN:Carlos Pereira",
  "TEL;TYPE=CELL:+55 69 96666-3333",
  "EMAIL:carlos@exemplo.com",
  "END:VCARD",
  "BEGIN:VCARD",
  "VERSION:3.0",
  "N:Lima;Beatriz;;;",
  "TEL:(69) 95555-4444",
  "END:VCARD",
  "BEGIN:VCARD",
  "VERSION:3.0",
  "FN:Sem Número",
  "END:VCARD",
].join("\r\n");
const parsedVcf = parseContactsVCard(vcf);
assert.equal(parsedVcf.contacts.length, 2);
assert.equal(parsedVcf.contacts[0].phone, "+5569966663333");
assert.equal(parsedVcf.contacts[1].name, "Beatriz Lima");
assert.equal(parsedVcf.rejected.length, 1);

// Análise de duplicados: existente no workspace + repetido no arquivo
const analysis = analyzeImport(
  [
    { name: "Maria", phone: "+5569999990000", email: null },
    { name: "João", phone: "+5569988881111", email: null },
    { name: "João de novo", phone: "+5569988881111", email: null },
    { name: "Ana", phone: "+5569977772222", email: null },
  ],
  ["(69) 99999-0000"] // formato antigo cadastrado manualmente
);
assert.equal(analysis.fresh.length, 2);
assert.equal(analysis.existing.length, 1);
assert.equal(analysis.repeatedInFile.length, 1);

console.log("import-contacts: todos os testes passaram");
