import React, { useState, useEffect } from 'react';
import CheckIcon from '@mui/icons-material/Check';
import PersonIcon from '@mui/icons-material/Person';
import HomeIcon from '@mui/icons-material/Home';

interface Step {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

interface StepperProps {
  steps: Step[];
  currentStep: number;
  onStepClick?: (stepIndex: number) => void;
  className?: string;
  disabledSteps?: number[]; // Array of step indices that should be disabled
}

const Stepper: React.FC<StepperProps> = ({
  steps,
  currentStep,
  onStepClick,
  className = '',
  disabledSteps = []
}) => {
  const [isMobile, setIsMobile] = useState(false);

  // Check if we're in mobile view
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 770);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const getStepStatus = (stepIndex: number) => {
    if (disabledSteps.includes(stepIndex)) return 'disabled';
    if (stepIndex < currentStep) return 'completed';
    if (stepIndex === currentStep) return 'active';
    return 'inactive';
  };

  const getStepClasses = (stepIndex: number) => {
    const status = getStepStatus(stepIndex);
    const isDisabled = disabledSteps.includes(stepIndex);
    
    const baseClasses = `stepper-step flex items-center transition-all duration-300 ${
      isDisabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
    } ${isMobile ? 'p-3 rounded-xl' : 'p-3 rounded-lg'}`;
    
    switch (status) {
      case 'completed':
        return `${baseClasses} completed bg-green-50 border border-green-200 text-green-800 ${isMobile ? 'shadow-sm' : ''}`;
      case 'active':
        return `${baseClasses} active bg-gradient-to-r from-orange-50 via-amber-50 to-orange-50 border border-orange-300 text-orange-900 ${isMobile ? 'shadow-lg transform scale-105' : 'shadow-sm'}`;
      case 'disabled':
        return `${baseClasses} bg-gray-50 border border-gray-200 text-gray-400`;
      case 'inactive':
        return `${baseClasses} bg-gray-50 border border-gray-200 text-gray-500`;
      default:
        return baseClasses;
    }
  };

  const getIconClasses = (stepIndex: number) => {
    const status = getStepStatus(stepIndex);
    
    const baseClasses = `stepper-step-number flex items-center justify-center mr-3 transition-all duration-300 ${
      isMobile ? 'w-8 h-8 rounded-full text-sm font-semibold' : 'w-10 h-10 rounded-full'
    }`;
    
    switch (status) {
      case 'completed':
        return `${baseClasses} bg-green-200 text-green-800`;
      case 'active':
        return `${baseClasses} bg-gradient-to-r from-orange-400 via-amber-400 to-orange-400 text-white shadow-md`;
      case 'disabled':
        return `${baseClasses} bg-gray-200 text-gray-400`;
      case 'inactive':
        return `${baseClasses} bg-gray-200 text-gray-500`;
      default:
        return baseClasses;
    }
  };

  return (
    <div className={`stepper-container space-y-2 ${className} ${isMobile ? 'mobile-stepper' : ''}`}>
      {steps.map((step, index) => {
        const status = getStepStatus(index);
        
        return (
          <div
            key={step.id}
            className={getStepClasses(index)}
            onClick={() => {
              if (!disabledSteps.includes(index)) {
                onStepClick?.(index);
              }
            }}
          >
            <div className={getIconClasses(index)}>
              {status === 'completed' ? (
                <CheckIcon className={isMobile ? "w-4 h-4" : "w-5 h-5"} />
              ) : (
                <span className={`flex items-center justify-center ${isMobile ? "w-4 h-4" : "w-5 h-5"}`}>
                  {step.icon}
                </span>
              )}
            </div>
            
            <div className="flex-1">
              <div className={`stepper-step-title font-medium ${isMobile ? 'text-sm' : 'text-sm'}`}>
                {step.title}
              </div>
              <div className={`stepper-step-description opacity-75 mt-0.5 ${isMobile ? 'text-xs' : 'text-xs'}`}>
                {step.description}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default Stepper;
