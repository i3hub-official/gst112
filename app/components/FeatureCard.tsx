import { ReactNode } from "react";

interface FeatureCardProps {
  icon: ReactNode; // Lucide icon or JSX
  title: string;
  description: string;
}

const FeatureCard = ({ icon, title, description }: FeatureCardProps) => {
  return (
    <div className="card hover:shadow-2xl transition-all duration-300">
      <div className="flex items-center mb-4">
        <div className="w-12 h-12 rounded-full flex items-center justify-center mr-4 bg-primary/20">
          <span className="text-2xl text-primary">{icon}</span>
        </div>
        <h3 className="text-xl font-semibold text-foreground">{title}</h3>
      </div>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
};

export default FeatureCard;
