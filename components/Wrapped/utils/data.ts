import friendlyWords from "friendly-words";
import title from "title";
import { faker, allFakers } from "@faker-js/faker";
import type { Faker } from "@faker-js/faker";

export type moneyCents = number;

export type date = `${number}-${number}-${number}`;

export type orgCategory =
    | "hackathon"
    | "hack club"
    | "nonprofit"
    | "event"
    | "high school hackathon"
    | "robotics team"
    | "hardware grant"
    | "hack club hq"
    | "outernet guild"
    | "grant recipient"
    | "salary"
    | "ai";

export interface SpendingByLocation {
    [key: string]: number;
}

export interface PlatinumCard {
    organization: string;
    lastFourDigits: string;
}

export interface SpendingByCategory {
    [key: string]: number;
}

export interface SpendingByMerchant {
    [key: string]: number;
}

export interface SpendingByUser {
    [key: string]: number;
}

export interface ContractorEarnings {
    amount: moneyCents;
    paymentCount: number;
    organizations: {
        name: string;
        amount: moneyCents;
        roles: string[];
    }[];
}

export interface ContractorsPaid {
    amount: moneyCents;
    paymentCount: number;
    recipientCount: number;
    invoiceCount: number;
    medianApprovalSeconds: number | null;
}

export interface IndividualData {
    name: string;
    firstName: string;
    id: number;
    totalMoneySpent: number;
    spendingByDate: {
        [key: date]: moneyCents;
    };
    ranking: number;
    averageReceiptUploadTime: number;
    lostReceiptCount: number;
    spendingByLocation: SpendingByLocation;
    platinumCard: PlatinumCard | null;
    words: string[];
    spendingByCategory: SpendingByCategory;
    spendingByMerchant: SpendingByMerchant;
    // The top merchant's name, and its logo (SVG markup) when YellowPages has
    // one. Older HCB versions don't send it.
    topMerchant?: {
        name: string;
        icon: string | null;
    } | null;
    cardGrantCount: number;
    cardGrantAmount: number;
    reimbursementCount: number;
    reimbursementAmount: number;
    wiseTransferCount: number;
    wiseTransferAmount: number;
    bestFriend: {
        name: string;
        profile_picture: string;
        comments: number;
    } | null;
    contractorEarnings: ContractorEarnings | null;
    contractorsPaid: ContractorsPaid | null;
}

export interface OrgData {
    spent: moneyCents;
    raised: moneyCents;
    spendingByDate: {
        [key: date]: moneyCents;
    };
    spendingByLocation: SpendingByLocation;
    spendingByCategory: SpendingByCategory;
    spendingByMerchant: SpendingByMerchant;
    spendingByUser: SpendingByUser;
    category: orgCategory | null;
}

export interface HCBGrowthStat {
    total: number;
    new: number;
}

export interface SpendingByDate {
    [key: date]: moneyCents;
}

export interface HCBData {
    spent: moneyCents;
    raised: moneyCents;
    organizations: HCBGrowthStat;
    users: HCBGrowthStat;
    spendingByLocation: SpendingByLocation;
    spendingByCategory: SpendingByCategory;
    spendingByMerchant: SpendingByMerchant;
    merchantCount: number;
    spendingByDate: SpendingByDate;
}

export interface WrappedData {
    individual: IndividualData;
    organizations: {
        [key: string]: OrgData;
    };
    hcb: HCBData;
}

export default {
    individual: {
        name: "Orpheus",
        firstName: "Orpheus",
        id: 1,
        totalMoneySpent: 0.0,
        spendingByDate: {
            "01-01-2026": 0
        },
        ranking: 0.05,
        averageReceiptUploadTime: 55, // in seconds
        lostReceiptCount: 9999999,
        platinumCard: {
            organization: "Sam's Shillings",
            lastFourDigits: "5609"
        },
        words: ["legal", "safe", "not fraud", "approved", "approved by @zrl"],
        spendingByLocation: {
            "United States of America - West Hollywood - 90069": 0,
            "Singapore - 000000": 0
        },
        spendingByCategory: {
            "fast food": 9,
            health: 72,
            "buisness expenses": 93
        },
        spendingByMerchant: {
            "AMAZON.COM": 99990,
            "Covenant Hills Christian Campground": 1
        },
        cardGrantCount: 0,
        cardGrantAmount: 0,
        reimbursementCount: 0,
        reimbursementAmount: 0,
        wiseTransferCount: 0,
        wiseTransferAmount: 0,
        bestFriend: null,
        contractorEarnings: null,
        contractorsPaid: null
    },
    organizations: {
        hq: {
            category: "hack club hq",
            spent: 0,
            raised: 0,
            spendingByDate: {
                "01-01-2026": 0
            },
            spendingByLocation: {
                "United States of America - West Hollywood - 90069": 0,
                "Singapore - 000000": 0
            },
            spendingByCategory: {
                "fast food": 9,
                health: 72,
                "buisness expenses": 93
            },
            spendingByMerchant: {
                "AMAZON.COM": 99990,
                "Covenant Hills Christian Campground": 1
            },
            spendingByUser: {}
        }
    },
    hcb: {
        raised: 0.0,
        spent: 0.0,
        organizations: {
            total: 22,
            new: 1
        },
        users: {
            total: 2103,
            new: 99
        },
        spendingByLocation: {
            "United States of America - West Hollywood - 90069": 0,
            "Singapore - 000000": 0
        },
        spendingByCategory: {
            "fast food": 9,
            health: 72,
            "buisness expenses": 93
        },
        spendingByMerchant: {
            "AMAZON.COM": 99990,
            "Covenant Hills Christian Campground": 1
        },
        merchantCount: 0,
        spendingByDate: {
            "01-01-2026": 0
        }
    }
} satisfies WrappedData;

function getRandomArbitrary(min: number, max: number) {
    return Math.floor(Math.random() * (max - min) + min);
}

function getRandomWord(words: string[]) {
    return words[Math.floor(Math.random() * words.length)];
}

const zeroPad = (num: number, places: number) =>
    String(num).padStart(places, "0");
const camelToSnakeCase = (str: string) =>
    str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);

export function generateTestOrganizations() {
    let organizations: {
        [key: string]: OrgData;
    } = {};
    for (let i = 0; i < getRandomArbitrary(1, 20); i++) {
        let name = title(
            `${getRandomWord(friendlyWords.predicates)} ${getRandomWord(
                friendlyWords.teams
            )}`
        );
        let category = [
            "hackathon",
            "hack club",
            "nonprofit",
            "event",
            "high school hackathon",
            "robotics team",
            "hardware grant",
            "hack club hq",
            "outernet guild",
            "grant recipient",
            "salary",
            "ai"
        ][Math.floor(Math.random() * 12)] as orgCategory;
        let spent = getRandomArbitrary(0, 9999);
        let raised = getRandomArbitrary(spent, 10999);
        let individualSpent = getRandomArbitrary(0, spent);
        let slug = camelToSnakeCase(name);
        organizations[slug] = {
            name,
            category,
            spent,
            raised,
            spendingByDate: generateSpendingByDate(spent),
            spendingByLocation: generateSpendingByLocation(spent),
            spendingByCategory: generateSpendingByCategory(spent),
            spendingByMerchant: generateSpendingByMerchant(spent),
            spendingByUser: generateSpendingByUser(spent)
        } as OrgData;
    }
    return organizations;
}

export function generateSpendingByCategory(max: number): SpendingByCategory {
    const categories = [
        "fast food",
        "health",
        "business expenses",
        "travel",
        "entertainment",
        "groceries",
        "clothing",
        "electronics",
        "home improvement",
        "beauty",
        "books",
        "office supplies",
        "pet supplies",
        "toys",
        "sporting goods",
        "music",
        "movies",
        "jewelry",
        "crafts",
        "automotive",
        "baby",
        "food delivery",
        "furniture",
        "gifts",
        "hobbies",
        "outdoor",
        "party supplies",
        "tools",
        "video games",
        "other"
    ];
    const spendingByCategory: SpendingByCategory = {};
    let totalSpent = 0;
    for (let i = 0; i < categories.length; i++) {
        const category = categories[i];
        if (i === categories.length - 1) {
            spendingByCategory[category] = max - totalSpent;
        } else if (Math.random() < 0.9) {
            const amount = getRandomArbitrary(
                1,
                max - totalSpent - (categories.length - i - 1)
            );
            spendingByCategory[category] = amount;
            totalSpent += amount;
        }
    }
    return spendingByCategory;
}

export function generateSpendingByMerchant(max: number): SpendingByMerchant {
    const merchants = Array(getRandomArbitrary(20, 200))
        .fill(0)
        .map(() => faker.company.name().toUpperCase());
    const spendingByMerchant: SpendingByMerchant = {};
    let totalSpent = 0;
    for (let i = 0; i < merchants.length; i++) {
        const merchant = merchants[i];
        if (i === merchants.length - 1) {
            spendingByMerchant[merchant] = max - totalSpent;
        } else if (Math.random() < 0.8) {
            const amount = getRandomArbitrary(
                1,
                max - totalSpent - (merchants.length - i - 1)
            );
            spendingByMerchant[merchant] = amount;
            totalSpent += amount;
        }
    }
    return spendingByMerchant;
}

export function generateSpendingByUser(max: number): SpendingByUser {
    const names = [
        1,
        ...Array(getRandomArbitrary(2, 20))
            .fill(0)
            .map(() => getRandomArbitrary(2, 20000))
    ];
    const spendingByUser: SpendingByUser = {};
    let totalSpent = 0;
    for (let i = 0; i < names.length; i++) {
        const name = names[i];
        if (i === names.length - 1) {
            spendingByUser[name] = max - totalSpent;
        } else if (Math.random() < 0.8) {
            const amount = getRandomArbitrary(
                1,
                max - totalSpent - (names.length - i - 1)
            );
            spendingByUser[name] = amount;
            totalSpent += amount;
        }
    }
    return spendingByUser;
}

const countries = {
    "United States of America": allFakers.en_US,
    Australia: allFakers.en_AU,
    Czechia: allFakers.cs_CZ,
    Germany: allFakers.de,
    Austria: allFakers.de_AT,
    Switzerland: allFakers.de_CH,
    Greece: allFakers.el,
    Canada: allFakers.en_CA,
    "Great Britain": allFakers.en_GB,
    India: allFakers.en_IN,
    Nigeria: allFakers.en_NG,
    "United States": allFakers.en_US,
    "South Africa": allFakers.en_ZA,
    Spain: allFakers.es,
    Mexico: allFakers.es_MX,
    Finland: allFakers.fi,
    France: allFakers.fr,
    Belgium: allFakers.fr_BE,
    Indonesia: allFakers.id_ID,
    Italy: allFakers.it,
    Japan: allFakers.ja,
    Korea: allFakers.ko,
    Netherlands: allFakers.nl,
    Norway: allFakers.nb_NO,
    Poland: allFakers.pl,
    Brazil: allFakers.pt_BR,
    Portugal: allFakers.pt_PT,
    Sweden: allFakers.sv,
    Thailand: allFakers.th,
    Turkish: allFakers.tr,
    Ukraine: allFakers.uk,
    China: allFakers.zh_CN,
    Taiwan: allFakers.zh_TW
};

export function generateSpendingByLocation(
    max: number,
    minCountries: number = 1
): SpendingByLocation {
    const locations = Array(getRandomArbitrary(minCountries, 20))
        .fill(0)
        .map(
            () =>
                Object.keys(countries)[
                    Math.floor(Math.random() * Object.keys(countries).length)
                ] as string
        );
    const spendingByLocation: SpendingByLocation = {};
    let totalSpent = 0;
    for (let i = 0; i < locations.length; i++) {
        const location = locations[i];
        if (i === locations.length - 1) {
            spendingByLocation[`${location}`] = max - totalSpent;
        } else if (Math.random() < 0.2) {
            const amount = getRandomArbitrary(
                1,
                max - totalSpent - (locations.length - i - 1)
            );
            spendingByLocation[`${location}`] = amount;
        } else if (Math.random() < 0.8) {
            let amount = getRandomArbitrary(
                1,
                max - totalSpent - (locations.length - i - 1)
            );
            const subdivisions = [];
            // @ts-ignore
            let localFaker: Faker = countries[location];
            for (let a = 0; a < getRandomArbitrary(0, 300) && amount > 0; i++) {
                let type = ["postal", "city", "state"][
                    Math.floor(Math.random() * 3)
                ];
                let randomLocation = "";
                if (type == "postal") {
                    randomLocation = localFaker.location.zipCode();
                    const spendingData = {
                        amount: getRandomArbitrary(1, amount),
                        [type]: randomLocation
                    };
                    amount = amount - spendingData.amount;
                    spendingByLocation[`${location} - ${randomLocation}`] =
                        spendingData.amount;
                } else if (type == "city") {
                    randomLocation = localFaker.location.city();
                    const spendingData = {
                        amount: getRandomArbitrary(1, amount),
                        [type]: randomLocation
                    };
                    amount = amount - spendingData.amount;
                    spendingByLocation[`${location} - ${randomLocation}`] =
                        spendingData.amount;
                } else if (type == "state") {
                    randomLocation = localFaker.location.state();
                    const spendingData = {
                        amount: getRandomArbitrary(1, amount),
                        [type]: randomLocation
                    };
                    amount = amount - spendingData.amount;
                    spendingByLocation[`${location} - ${randomLocation}`] =
                        spendingData.amount;
                }
            }
            totalSpent += amount;
        }
    }
    return spendingByLocation;
}

export function generateSpendingByDate(max: number): SpendingByDate {
    const daysInYear = 365;
    const spendingByDate: SpendingByDate = {};
    let totalSpent = 0;
    for (let i = 0; i < daysInYear; i++) {
        const date = new Date(2026, 0, i + 1);
        if (i === daysInYear - 1) {
            spendingByDate[
                date.toISOString().slice(0, 10).replaceAll("/", "-") as date
            ] = max - totalSpent;
        } else {
            const amount = getRandomArbitrary(0, (max - totalSpent) / 40);
            spendingByDate[
                date.toISOString().slice(0, 10).replaceAll("/", "-") as date
            ] = amount;
            totalSpent += amount;
        }
    }
    return spendingByDate;
}

export function generateContractorEarnings(): ContractorEarnings {
    const organizations = Array(getRandomArbitrary(1, 4))
        .fill(0)
        .map(() => ({
            name: title(
                `${getRandomWord(friendlyWords.predicates)} ${getRandomWord(
                    friendlyWords.teams
                )}`
            ),
            amount: getRandomArbitrary(5000, 800000),
            // One-off payments have no payroll position, so no role.
            roles: Math.random() > 0.3 ? [faker.person.jobTitle()] : []
        }))
        .sort((a, b) => b.amount - a.amount);
    return {
        amount: organizations.reduce((sum, org) => sum + org.amount, 0),
        paymentCount: getRandomArbitrary(organizations.length, 30),
        organizations
    };
}

export function generateContractorsPaid(): ContractorsPaid {
    // Some organizers only send one-off payments and never review invoices.
    const invoiceCount = Math.random() > 0.3 ? getRandomArbitrary(1, 40) : 0;
    const paymentCount = Math.max(invoiceCount, getRandomArbitrary(1, 40));
    return {
        amount: getRandomArbitrary(10000, 2000000),
        paymentCount,
        recipientCount: getRandomArbitrary(1, Math.min(paymentCount, 14)),
        invoiceCount,
        medianApprovalSeconds:
            invoiceCount > 0 ? getRandomArbitrary(300, 5 * 86400) : null
    };
}

export function generateTestData() {
    let totalMoneySpent = Math.ceil(Math.random() * 100000);
    let overallRankingBracket = Math.ceil(Math.random() * 19);
    let teenager = Math.random() > 0.5;
    let adult = !teenager;
    let organizations = generateTestOrganizations();
    let newOrganizations = getRandomArbitrary(40, 1000);
    let newUsers = getRandomArbitrary(newOrganizations, 1500);
    let firstName = faker.person.firstName();
    let individual = {
        name: firstName + " " + faker.person.lastName(),
        firstName,
        id: 1,
        totalMoneySpent,
        ranking: overallRankingBracket / 20,
        averageReceiptUploadTime: getRandomArbitrary(60, 63072000), // in seconds
        lostReceiptCount: getRandomArbitrary(0, 300),
        platinumCard:
            Math.random() > 0.5
                ? {
                      organization: title(
                          `${getRandomWord(
                              friendlyWords.predicates
                          )} ${getRandomWord(friendlyWords.teams)}`
                      ),
                      lastFourDigits: zeroPad(getRandomArbitrary(0, 9999), 4)
                  }
                : null,
        words: Array(getRandomArbitrary(5, 20))
            .fill(0)
            .map(() => getRandomWord(friendlyWords.predicates)),
        spendingByDate: generateSpendingByDate(totalMoneySpent),
        spendingByLocation: generateSpendingByLocation(totalMoneySpent),
        spendingByCategory: generateSpendingByCategory(totalMoneySpent),
        spendingByMerchant: generateSpendingByMerchant(totalMoneySpent),
        // Each of these slides is skipped when its numbers are zero or null, so
        // leave some of them empty to exercise both paths.
        ...(Math.random() > 0.5
            ? { cardGrantCount: getRandomArbitrary(1, 20), cardGrantAmount: getRandomArbitrary(1000, 500000) }
            : { cardGrantCount: 0, cardGrantAmount: 0 }),
        ...(Math.random() > 0.5
            ? { reimbursementCount: getRandomArbitrary(1, 40), reimbursementAmount: getRandomArbitrary(1000, 300000) }
            : { reimbursementCount: 0, reimbursementAmount: 0 }),
        ...(Math.random() > 0.5
            ? { wiseTransferCount: getRandomArbitrary(1, 15), wiseTransferAmount: getRandomArbitrary(5000, 1000000) }
            : { wiseTransferCount: 0, wiseTransferAmount: 0 }),
        bestFriend:
            Math.random() > 0.5
                ? {
                      name: faker.person.fullName(),
                      profile_picture: faker.image.avatar(),
                      comments: getRandomArbitrary(3, 200)
                  }
                : null,
        contractorEarnings:
            Math.random() > 0.5 ? generateContractorEarnings() : null,
        contractorsPaid: Math.random() > 0.5 ? generateContractorsPaid() : null
    };

    let hcb = {
        raised: getRandomArbitrary(totalMoneySpent, 9999999),
        spent: getRandomArbitrary(totalMoneySpent, 9999999),
        organizations: {
            total: getRandomArbitrary(newOrganizations, 3000),
            new: newOrganizations
        },
        users: {
            total: getRandomArbitrary(newUsers, 6000),
            new: newUsers
        },
        spendingByDate: {},
        spendingByLocation: {},
        spendingByCategory: {},
        spendingByMerchant: {},
        merchantCount: getRandomArbitrary(2000, 9000),
    };

    hcb.spendingByDate = generateSpendingByDate(hcb.spent);
    hcb.spendingByLocation = generateSpendingByLocation(hcb.spent, 10);
    hcb.spendingByCategory = generateSpendingByCategory(hcb.spent);
    hcb.spendingByMerchant = generateSpendingByMerchant(hcb.spent);

    let data: WrappedData = {
        individual,
        organizations,
        hcb
    };

    return data;
}
