export default function HowItWorks() {
  const steps = [
    {
      number: '01',
      title: 'Buy $IMG Tokens',
      description: 'Purchase $IMG tokens on PancakeSwap using BNB on Binance Smart Chain.',
    },
    {
      number: '02',
      title: 'Hold & Earn',
      description: '5% tax on all transactions is collected and automatically swapped to BNB.',
    },
    {
      number: '03',
      title: 'Claim Rewards',
      description: 'Rewards accumulate in real-time. Claim your BNB rewards anytime from your dashboard.',
    },
    {
      number: '04',
      title: 'Repeat',
      description: 'The longer you hold, the more BNB rewards you accumulate. Passive income made easy.',
    },
  ];

  return (
    <section id="how-it-works" className="glass-card p-8 max-w-4xl mx-auto mb-12">
      <h2 className="text-3xl font-bold mb-8">How It Works</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {steps.map((step) => (
          <div key={step.number} className="flex gap-4 text-left">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                <span className="text-primary font-bold">{step.number}</span>
              </div>
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
              <p className="text-gray-400">{step.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
