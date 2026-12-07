import {
  Award,
  BookOpen,
  Box,
  Building2,
  Cpu,
  Home,
  Layers,
  Mail,
  Microchip,
  Newspaper,
  Users,
} from 'lucide-react';

export function renderNavIcon(href: string, className = 'h-full w-full') {
  const iconProps = { strokeWidth: 1.5, className };
  switch (href) {
    case '/':
      return <Home {...iconProps} />;
    case '/qura':
      return <Layers {...iconProps} />;
    case '/concept':
      return <Box {...iconProps} />;
    case '/labs':
      return <Microchip {...iconProps} />;
    case '/technology':
      return <Cpu {...iconProps} />;
    case '/about':
      return <Building2 {...iconProps} />;
    case '/team':
      return <Users {...iconProps} />;
    case '/recognition':
      return <Award {...iconProps} />;
    case '/insights':
      return <BookOpen {...iconProps} />;
    case '/blog':
      return <Newspaper {...iconProps} />;
    case '/contact':
      return <Mail {...iconProps} />;
    default:
      return <Layers {...iconProps} />;
  }
}
