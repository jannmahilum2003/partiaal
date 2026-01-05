import { useState, useEffect } from "react";
import { Menu, LogOut, Users, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { supabase } from "@/lib/supabase";

interface Officer {
  id: string;
  name: string;
  position: string;
  image?: string;
}

interface OrganizationsPageProps {
  activeNav: string;
  setActiveNav: (nav: string) => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
  sidebarTitle?: string;
  navItems?: string[];
}

const organizationsList = [
  {
    id: "osld",
    name: "Office of Student and Leadership Development",
    shortName: "OSLD",
  },
  {
    id: "ao",
    name: "Accredited Organizations",
    shortName: "AO",
  },
  {
    id: "lsg",
    name: "Local Student Government",
    shortName: "LSG",
  },
  {
    id: "gsc",
    name: "Graduating Student Council",
    shortName: "GSC",
  },
  {
    id: "used",
    name: "University Student Entrepreneurship Development",
    shortName: "USED",
  },
  {
    id: "coa",
    name: "Commission on Audit",
    shortName: "COA",
  },
  {
    id: "usg",
    name: "University Student Government",
    shortName: "USG",
  },
  {
    id: "lco",
    name: "League of Campus Organization",
    shortName: "LCO",
  },
  {
    id: "tgp",
    name: "The Gold Panicles",
    shortName: "TGP",
  },
];

export default function OrganizationsPage({
  activeNav,
  setActiveNav,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
  sidebarTitle = "OSLD",
  navItems = [
    "Dashboard",
    "Accounts",
    "Submissions",
    "Form Templates",
    "Create Account",
    "Activity Logs",
    "Officers",
    "Organizations",
  ],
}: OrganizationsPageProps) {
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<string | null>(null);
  const [officers, setOfficers] = useState<{ [key: string]: Officer[] }>({});
  const [advisers, setAdvisers] = useState<{ [key: string]: Officer[] }>({});
  const [loading, setLoading] = useState(false);

  const handleLogout = () => {
    window.location.href = "/";
  };

  // Load officers and advisers for selected organization
  useEffect(() => {
    const loadOfficersAndAdvisers = async () => {
      if (!selectedOrg) return;
      
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from("org_officers")
          .select("*")
          .eq("organization", selectedOrg);

        if (!error && data) {
          // Separate officers and advisers based on position
          const loadedOfficers = data.filter(
            (item) => !item.position.toLowerCase().includes("adviser")
          );
          const loadedAdvisers = data.filter((item) =>
            item.position.toLowerCase().includes("adviser")
          );

          setOfficers((prev) => ({
            ...prev,
            [selectedOrg]: loadedOfficers,
          }));
          setAdvisers((prev) => ({
            ...prev,
            [selectedOrg]: loadedAdvisers,
          }));
        }
      } catch (err) {
        console.error("Error loading officers and advisers:", err);
      }
      setLoading(false);
    };

    loadOfficersAndAdvisers();
  }, [selectedOrg]);

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Mobile Menu Button */}
      <Button
        className="lg:hidden fixed top-4 left-4 z-50 rounded-full w-12 h-12 shadow-lg"
        style={{ backgroundColor: "#003b27" }}
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      >
        <Menu className="h-6 w-6" style={{ color: "#d4af37" }} />
      </Button>

      {/* Sidebar */}
      <div
        className={`${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 fixed lg:relative w-72 h-full text-white flex flex-col shadow-xl transition-transform duration-300 z-40`}
        style={{ backgroundColor: "#003b27" }}
      >
        <div className="p-6 border-b border-white/10">
          <h1 className="text-xl font-bold" style={{ color: "#d4af37" }}>
            {sidebarTitle}
          </h1>
        </div>

        <nav className="flex-1 px-4 py-6">
          {navItems.map((item) => (
            <Button
              key={item}
              onClick={() => {
                setActiveNav(item);
                setIsMobileMenuOpen(false);
              }}
              className={`w-full justify-start mb-2 text-left font-semibold transition-all whitespace-normal text-sm leading-tight py-3 h-auto ${
                activeNav === item
                  ? "text-[#003b27]"
                  : "text-white hover:bg-[#d4af37] hover:text-[#003b27]"
              }`}
              style={
                activeNav === item ? { backgroundColor: "#d4af37" } : undefined
              }
              variant={activeNav === item ? "default" : "ghost"}
            >
              {item}
            </Button>
          ))}
          <Button
            onClick={() => setIsLogoutDialogOpen(true)}
            className="w-full justify-start mb-2 text-left font-semibold transition-all text-white hover:bg-red-600"
            variant="ghost"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </nav>
      </div>

      {/* Overlay for mobile */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setIsMobileMenuOpen(false)}
        ></div>
      )}

      {/* Main Content */}
      <div className="flex-1 overflow-auto pt-16 lg:pt-0">
        <div className="p-4 lg:p-8">
          <h2
            className="text-2xl lg:text-4xl font-bold mb-6"
            style={{ color: "#003b27" }}
          >
            Organizations
          </h2>

          {!selectedOrg ? (
            // Organizations List View
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {organizationsList.map((org) => (
                <Card
                  key={org.id}
                  className="p-6 cursor-pointer hover:shadow-lg transition-all border-l-4 hover:scale-[1.02]"
                  style={{ borderLeftColor: "#003b27" }}
                  onClick={() => setSelectedOrg(org.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: "#003b27" }}
                      >
                        <Users className="h-6 w-6" style={{ color: "#d4af37" }} />
                      </div>
                      <div>
                        <h3
                          className="font-bold text-lg"
                          style={{ color: "#003b27" }}
                        >
                          {org.shortName}
                        </h3>
                        <p className="text-sm text-gray-600">{org.name}</p>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-400" />
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            // Organization Detail View with Officers
            <div>
              <Button
                variant="ghost"
                onClick={() => setSelectedOrg(null)}
                className="mb-4"
                style={{ color: "#003b27" }}
              >
                ← Back to Organizations
              </Button>

              <Card
                className="p-6 border-t-4"
                style={{ borderTopColor: "#d4af37" }}
              >
                <div className="flex items-center gap-4 mb-6">
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: "#003b27" }}
                  >
                    <Users className="h-8 w-8" style={{ color: "#d4af37" }} />
                  </div>
                  <div>
                    <h3
                      className="font-bold text-2xl"
                      style={{ color: "#003b27" }}
                    >
                      {organizationsList.find((o) => o.id === selectedOrg)?.shortName}
                    </h3>
                    <p className="text-gray-600">
                      {organizationsList.find((o) => o.id === selectedOrg)?.name}
                    </p>
                  </div>
                </div>

                <h4
                  className="font-bold text-xl mb-4"
                  style={{ color: "#003b27" }}
                >
                  Advisers
                </h4>

                {loading ? (
                  <div className="text-center py-8 text-gray-500">
                    Loading advisers...
                  </div>
                ) : advisers[selectedOrg]?.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                    {advisers[selectedOrg].map((adviser) => (
                      <Card key={adviser.id} className="p-4">
                        <div className="flex items-center gap-3">
                          {adviser.image ? (
                            <img
                              src={adviser.image}
                              alt={adviser.name}
                              className="w-12 h-12 rounded-full object-cover"
                            />
                          ) : (
                            <div
                              className="w-12 h-12 rounded-full flex items-center justify-center bg-gray-200"
                            >
                              <Users className="h-6 w-6 text-gray-500" />
                            </div>
                          )}
                          <div>
                            <p className="font-semibold" style={{ color: "#003b27" }}>
                              {adviser.name}
                            </p>
                            <p className="text-sm text-gray-600">
                              {adviser.position.replace(/\s*adviser\s*/gi, '').trim()}
                            </p>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg mb-8">
                    No advisers added yet for this organization.
                  </div>
                )}

                <h4
                  className="font-bold text-xl mb-4"
                  style={{ color: "#003b27" }}
                >
                  Officers
                </h4>

                {loading ? (
                  <div className="text-center py-8 text-gray-500">
                    Loading officers...
                  </div>
                ) : officers[selectedOrg]?.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {officers[selectedOrg].map((officer) => (
                      <Card key={officer.id} className="p-4">
                        <div className="flex items-center gap-3">
                          {officer.image ? (
                            <img
                              src={officer.image}
                              alt={officer.name}
                              className="w-12 h-12 rounded-full object-cover"
                            />
                          ) : (
                            <div
                              className="w-12 h-12 rounded-full flex items-center justify-center bg-gray-200"
                            >
                              <Users className="h-6 w-6 text-gray-500" />
                            </div>
                          )}
                          <div>
                            <p className="font-semibold" style={{ color: "#003b27" }}>
                              {officer.name}
                            </p>
                            <p className="text-sm text-gray-600">
                              {officer.position}
                            </p>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg">
                    No officers added yet for this organization.
                  </div>
                )}
              </Card>
            </div>
          )}
        </div>
      </div>

      {/* Logout Confirmation Dialog */}
      <Dialog open={isLogoutDialogOpen} onOpenChange={setIsLogoutDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl" style={{ color: "#003b27" }}>
              Confirm Logout
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-base text-gray-700">
              Are you sure you want to logout?
            </p>
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setIsLogoutDialogOpen(false)}
              className="flex-1"
            >
              No
            </Button>
            <Button
              onClick={handleLogout}
              className="flex-1"
              style={{ backgroundColor: "#003b27" }}
            >
              Yes, Logout
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
