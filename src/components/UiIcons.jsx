// Raster masks derived from the existing Lucide icon set (ISC).
const masks = import.meta.glob("../assets/ui-icons/*.png", {
  eager: true, query: "?url&no-inline", import: "default",
});

function icon(name) {
  const source = masks[`../assets/ui-icons/${name}.png`];
  return function UiIcon({ size = 24, className = "", style, ...props }) {
    return (
      <span aria-hidden="true" {...props} className={`ui-icon ${className}`}
        style={{ "--icon-source": `url("${source}")`, width: size, height: size, ...style }} />
    );
  };
}

export const Activity = icon("Activity");
export const ArrowLeft = icon("ArrowLeft");
export const ArrowRight = icon("ArrowRight");
export const ArrowRightCircle = icon("ArrowRightCircle");
export const BarChart3 = icon("BarChart3");
export const Bell = icon("Bell");
export const Bot = icon("Bot");
export const CalendarDays = icon("CalendarDays");
export const Camera = icon("Camera");
export const CheckCheck = icon("CheckCheck");
export const ChevronDown = icon("ChevronDown");
export const ChevronLeft = icon("ChevronLeft");
export const ChevronRight = icon("ChevronRight");
export const CircleAlert = icon("CircleAlert");
export const CircleCheck = icon("CircleCheck");
export const CircleDollarSign = icon("CircleDollarSign");
export const CircleHelp = icon("CircleHelp");
export const CircleX = icon("CircleX");
export const ClipboardCheck = icon("ClipboardCheck");
export const ClipboardList = icon("ClipboardList");
export const ClipboardPlus = icon("ClipboardPlus");
export const Clock = icon("Clock");
export const Copy = icon("Copy");
export const Ellipsis = icon("Ellipsis");
export const Eye = icon("Eye");
export const EyeOff = icon("EyeOff");
export const Home = icon("Home");
export const ImagePlus = icon("ImagePlus");
export const Info = icon("Info");
export const KeyRound = icon("KeyRound");
export const Laptop = icon("Laptop");
export const LayoutDashboard = icon("LayoutDashboard");
export const LockKeyhole = icon("LockKeyhole");
export const LogIn = icon("LogIn");
export const LogOut = icon("LogOut");
export const Mail = icon("Mail");
export const MailCheck = icon("MailCheck");
export const MapPin = icon("MapPin");
export const Menu = icon("Menu");
export const Monitor = icon("Monitor");
export const Moon = icon("Moon");
export const Package = icon("Package");
export const PackageSearch = icon("PackageSearch");
export const PanelLeftClose = icon("PanelLeftClose");
export const PanelLeftOpen = icon("PanelLeftOpen");
export const Phone = icon("Phone");
export const Plus = icon("Plus");
export const Printer = icon("Printer");
export const ReceiptText = icon("ReceiptText");
export const RotateCcw = icon("RotateCcw");
export const Search = icon("Search");
export const Send = icon("Send");
export const Settings = icon("Settings");
export const Shield = icon("Shield");
export const ShieldX = icon("ShieldX");
export const Smartphone = icon("Smartphone");
export const Sun = icon("Sun");
export const Tablet = icon("Tablet");
export const Ticket = icon("Ticket");
export const TriangleAlert = icon("TriangleAlert");
export const User = icon("User");
export const UserCircle = icon("UserCircle");
export const UserCog = icon("UserCog");
export const UserPlus = icon("UserPlus");
export const UserRound = icon("UserRound");
export const Users = icon("Users");
export const Wrench = icon("Wrench");
export const X = icon("X");
