import { Check, X } from 'lucide-react';

const TIERS = [
  {
    name: 'Free',
    price: '$0',
    description: 'Perfect for trying out the platform.',
    credits: '10 credits/mo',
    features: [
      '720p Resolution',
      'Watermarked videos',
      'Standard generation speed',
      'Public gallery only',
      'Basic styles',
    ],
    notIncluded: [
      'Commercial license',
      'Priority support',
      'API access',
    ],
    cta: 'Current Plan',
    current: true,
  },
  {
    name: 'Pro',
    price: '$29',
    description: 'For content creators and professionals.',
    credits: '100 credits/mo',
    features: [
      '1080p Resolution',
      'No watermarks',
      'Fast generation speed',
      'Private gallery',
      'All styles & motions',
      'Commercial license',
    ],
    notIncluded: [
      'API access',
      'Dedicated GPU',
    ],
    cta: 'Upgrade to Pro',
    popular: true,
  },
  {
    name: 'Enterprise',
    price: '$99',
    description: 'For agencies and high-volume users.',
    credits: '500 credits/mo',
    features: [
      '4K Resolution',
      'No watermarks',
      'Priority queue (Instant)',
      'API Access',
      'Custom trained models',
      'Dedicated account manager',
      'SSO & Team management',
    ],
    notIncluded: [],
    cta: 'Contact Sales',
  },
];

export function Pricing() {
  return (
    <div className="space-y-12 py-8">
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <h1 className="text-4xl font-bold text-slate-900">Simple, Transparent Pricing</h1>
        <p className="text-lg text-slate-500">
          Choose the plan that fits your creative needs. Upgrade or downgrade at any time.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto">
        {TIERS.map((tier) => (
          <div
            key={tier.name}
            className={`relative rounded-2xl p-8 border ${
              tier.popular
                ? 'border-indigo-600 shadow-xl shadow-indigo-100 bg-white scale-105 z-10'
                : 'border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow'
            }`}
          >
            {tier.popular && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-indigo-600 text-white px-4 py-1 rounded-full text-sm font-bold shadow-lg shadow-indigo-200">
                Most Popular
              </div>
            )}

            <div className="space-y-4 mb-8">
              <h3 className="text-xl font-bold text-slate-900">{tier.name}</h3>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-bold text-slate-900">{tier.price}</span>
                <span className="text-slate-500">/month</span>
              </div>
              <p className="text-slate-500 text-sm">{tier.description}</p>
              <div className="py-3 px-4 bg-slate-50 rounded-lg text-center font-bold text-slate-700">
                {tier.credits}
              </div>
            </div>

            <ul className="space-y-4 mb-8">
              {tier.features.map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-sm text-slate-600">
                  <Check className="w-5 h-5 text-indigo-600 shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
              {tier.notIncluded.map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-sm text-slate-400">
                  <X className="w-5 h-5 text-slate-300 shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <button
              className={`w-full py-3 rounded-xl font-bold transition-all ${
                tier.popular
                  ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200'
                  : tier.current
                  ? 'bg-slate-100 text-slate-400 cursor-default'
                  : 'bg-white border-2 border-slate-200 text-slate-700 hover:border-indigo-600 hover:text-indigo-600'
              }`}
              disabled={tier.current}
            >
              {tier.cta}
            </button>
          </div>
        ))}
      </div>

      <div className="max-w-3xl mx-auto bg-slate-900 rounded-2xl p-8 text-center text-white space-y-4">
        <h3 className="text-2xl font-bold">Need a custom enterprise solution?</h3>
        <p className="text-slate-300">
          We offer dedicated GPU clusters, private model fine-tuning, and SLA guarantees for high-volume needs.
        </p>
        <button className="bg-white text-slate-900 px-6 py-3 rounded-xl font-bold hover:bg-indigo-50 transition-colors">
          Contact Enterprise Sales
        </button>
      </div>
    </div>
  );
}
