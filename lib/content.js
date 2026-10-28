// Static editorial content. No fabricated testimonials, projects, certifications or partnerships.
export const SOLUTIONS = {
  residential: {
    title: "Residential solar",
    intro: "Rooftop systems for homes, sized to your electricity use.",
    points: ["Panels, inverters and batteries available to buy online", "Hybrid and grid-tied options", "Indicative sizing with our builder, confirmed by our team", "Itemised PDF quotation before you commit"],
    categories: ["solar-panels", "inverters", "batteries"],
  },
  commercial: {
    title: "Commercial solar",
    intro: "Shops, offices, schools and clinics: reduce daytime energy cost and add backup.",
    points: ["Three-phase inverters and larger arrays", "Site survey and load review on request", "Formal quotation with revisions as the scope changes", "Staged delivery and installation planning"],
    categories: ["solar-packages", "inverters", "mounting"],
  },
  industrial: {
    title: "Industrial solar",
    intro: "Large systems are specified through a structured RFQ with our engineers.",
    points: ["Commercial-scale inverters and mounting systems", "Quotation-only pricing for bulk requirements", "Written scope, assumptions and exclusions", "Warranty terms stated per product"],
    categories: ["inverters", "mounting", "solar-packages"],
  },
};

export const FAQ = [
  ["How do I get a price for a larger system?", "Add items to your quote list or describe your project on the quotation form. Our team prepares an itemised quotation you can accept, decline, or ask us to revise."],
  ["Can I buy online?", "Yes, for products with a listed price and stock. Pay by cash on delivery or bank transfer. Orders paid by bank transfer are held until our team verifies the payment."],
  ["Do you accept card payments?", "Not currently. Online card payment needs a payment-gateway integration that has not been enabled on this store."],
  ["How accurate is the system builder?", "It is a planning estimate based on assumptions shown on the page. It does not replace a site survey or engineering design."],
  ["How long is a quotation valid?", "Each quotation states its own validity date, set by default to 14 days from issue."],
  ["What happens if an item goes out of stock?", "Stock is checked again when you place the order. If an item sells out first, you are told before anything is charged."],
];

export const POLICIES = {
  shipping: { title: "Shipping policy", body: ["A flat PKR 2,500 delivery charge applies to each order and is shown at checkout before you place it.", "Delivery times depend on the product and destination and are confirmed by our team after order verification.", "Large or special-handling items may be quoted separately."] },
  returns: { title: "Returns policy", body: ["Contact us promptly if an item arrives damaged or incorrect, keeping the original packaging.", "Return eligibility depends on the product and its condition. Specific terms are confirmed in your order or quotation.", "Refunds are issued using the original payment method after the returned item is inspected."] },
  warranty: { title: "Warranty", body: ["Each product page lists the warranty period supplied by the manufacturer or us.", "Warranty claims require the order reference and product serial number.", "Warranties do not cover damage from incorrect installation, misuse or unauthorised repair."] },
  privacy: { title: "Privacy policy", body: ["We collect the details you provide (name, contact details, delivery address, project information) to process orders and quotations.", "We do not sell personal data. Data is stored in our database and accessed only by authorised staff.", "Contact us to request access to, correction of, or deletion of your data.", "This is template wording; have it reviewed against the laws that apply to your business before launch."] },
  terms: { title: "Terms of sale", body: ["Prices are in Pakistani Rupees and may change until an order is placed or a quotation is issued.", "Quotations are valid only until the date stated and are subject to stock availability.", "Ownership passes on full payment. Orders may be cancelled before dispatch.", "This is template wording; have it reviewed by a legal professional before launch."] },
};
