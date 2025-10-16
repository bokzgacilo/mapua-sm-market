import {
  Stack,
  Flex,
  InputGroup,
  Drawer,
  CloseButton,
  Portal,
  Image,
  Icon,
  Text,
  Button,
  useBreakpointValue,
  Dialog,
} from "@chakra-ui/react";
import { FaMapMarkerAlt, FaSearch, FaUser } from "react-icons/fa";
import { PiShoppingCartBold, PiHeartBold, PiUser } from "react-icons/pi";
import SideNavigation from "./custom/side-navigation";
import FooterNavigation from "./custom/footer-navigation";
import CartItem from "./custom/CartItem";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/helper/supabase";
import SearchInput from "./custom/SearchInput";
import { TfiMenu, TfiUser } from "react-icons/tfi";
import BranchSelector from "./BranchSelector";
import { LuUser } from "react-icons/lu";


export default function Layout({ children }) {
  const [open, setOpen] = useState(false);
  const [openSidebar, setOpenSidebar] = useState(false);
  const [cartItem, setCartItems] = useState([]);
  const [user, setUser] = useState(null);
  const [displayName, setDisplayName] = useState(null);
  const [mapOpen, setMapOpen] = useState(false)

  const [selectedBranch, setSelectedBranch] = useState({
    name: "SM Supermarket Aura Premier",
    address: "Metro Manila, Taguig City"
  });

  const isMobile = useBreakpointValue({ base: true, md: false })

  useEffect(() => {
    const fetchUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        setUser(user);
        // read from user.user_metadata
        const name =
          user.user_metadata?.display_name ||
          user.user_metadata?.full_name ||
          user.email?.split("@")[0];
        setDisplayName(name);
      } else {
        setUser(null);
        setDisplayName(null);
      }
    };

    fetchUser();

    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      fetchUser();
    });

    return () => {
      listener?.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (open) {
      const storedCart = JSON.parse(localStorage.getItem("cart")) || [];
      setCartItems(storedCart);
    }
  }, [open]);

  return (
    <Stack height="100dvh" gap={0}>
      <Flex
        w="100%"
        flexWrap="wrap"
        zIndex={5}
        direction="row"
        position="sticky"
        top="0"
        alignItems="center"
        p={4}
        gapY={4}
        backgroundColor="#0030FF"
      >
        <Flex order={1} justifyContent="center">
          <Image
            src="/images/smlogo.webp"
            height={{ base: "40px", md: "50px" }}
            alt="Logo"
          />
        </Flex>

        <Dialog.Root size="xl" open={mapOpen} onOpenChange={(e) => setMapOpen(e.open)}>
          <Dialog.Trigger asChild>
            <Flex
              ml="auto"
              order={{ base: 2, md: 2 }}
              alignItems="center"
              gap={2}
              color="#fff"
              cursor="pointer"
            >
              <Icon as={FaMapMarkerAlt} size="xl" color="#fff" />
              <Stack gap={0} display={{ base: "none", md: "block" }}>
                <Text fontSize="14px" fontWeight="bold">
                  {selectedBranch.name}
                </Text>
                <Text fontSize="10px">{selectedBranch.address}</Text>
              </Stack>
            </Flex>
          </Dialog.Trigger>
          <Portal>
            <Dialog.Backdrop />
            <Dialog.Positioner>
              <Dialog.Content>
                <Dialog.Header>
                  <Dialog.Title>Select Branch</Dialog.Title>
                </Dialog.Header>
                <Dialog.Body>
                  <BranchSelector />
                </Dialog.Body>
                <Dialog.Footer>
                  <Button size="xl" colorPalette="blue" onClick={() => {
                    console.log(localStorage.getItem('branch_location'))

                    let new_branch = JSON.parse(localStorage.getItem('branch_location'))
                    setSelectedBranch({
                      name: new_branch.branch_name,
                      address: new_branch.branch_address
                    });

                    setMapOpen(false)

                  }}>Select Branch</Button>
                </Dialog.Footer>
                <Dialog.CloseTrigger asChild>
                  <CloseButton />
                </Dialog.CloseTrigger>
              </Dialog.Content>
            </Dialog.Positioner>
          </Portal>
        </Dialog.Root>


        <Flex
          order={{ base: 4, md: 3 }}
          flexBasis={{ base: "100%", md: "auto" }}
          flex={{ base: "100%", md: "auto" }}
        >
          <InputGroup endElement={<FaSearch />}>
            <SearchInput />
          </InputGroup>
        </Flex>

        <Flex ml={4} order={{ base: 3, md: 4 }} gap={4} alignItems="center">
          {user ? (
            <Link href="/profile" passHref>
              <Icon
                as={LuUser}
                size="xl"
                color="#fff"
                cursor="pointer"
              />
            </Link>
          ) : (
            <Link href="/signin" passHref>
              {isMobile ?
                <Icon
                  as={LuUser}
                  size="xl"
                  color="#fff"
                  cursor="pointer"
                />
                :
                <Button size="xl" color="#0030FF" backgroundColor="#fff" fontWeight="semibold">
                  Hello, sign in?
                </Button>
              }

            </Link>
          )}

          <Drawer.Root
            size="md"
            open={open}
            onOpenChange={(e) => setOpen(e.open)}
          >
            <Drawer.Trigger asChild>
              {isMobile ? (
                <Icon
                  as={PiShoppingCartBold}
                  size="xl"
                  color="#fff"
                  cursor="pointer"
                  onClick={() => setOpen(true)}
                />
              ) : (
                <Button
                  size="xl"
                  color="#0030FF"
                  backgroundColor="#fff"
                  fontWeight="semibold"
                  onClick={() => setOpen(true)}
                >
                  My Cart
                </Button>
              )}
            </Drawer.Trigger>
            <Portal>
              <Drawer.Backdrop />
              <Drawer.Positioner>
                <Drawer.Content>
                  <Drawer.Header>
                    <Drawer.Title>My Cart</Drawer.Title>
                  </Drawer.Header>
                  <Drawer.Body>
                    {cartItem.length > 0 ? (
                      cartItem.map((item, key) => (
                        <CartItem key={key} data={item} />
                      ))
                    ) : (
                      <Text>No items in cart.</Text>
                    )}
                  </Drawer.Body>
                  <Drawer.Footer>
                    <Button w="full" colorPalette="blue" size="xl">
                      Checkout
                    </Button>
                  </Drawer.Footer>
                  <Drawer.CloseTrigger asChild>
                    <CloseButton size="sm" />
                  </Drawer.CloseTrigger>
                </Drawer.Content>
              </Drawer.Positioner>
            </Portal>
          </Drawer.Root>

          {/* {isMobile && (
            <Drawer.Root
              size="md"
              open={openSidebar}
              onOpenChange={(e) => setOpenSidebar(e.open)}
            >
              <Drawer.Trigger asChild>
                <Icon
                  as={TfiMenu}
                  size="xl"
                  color="#fff"
                  cursor="pointer"
                  onClick={() => setOpenSidebar(true)}
                />
              </Drawer.Trigger>
              <Portal>
                <Drawer.Backdrop />
                <Drawer.Positioner>
                  <Drawer.Content>
                    <Drawer.Body p={0}>
                      <SideNavigation />
                    </Drawer.Body>
                    <Drawer.CloseTrigger asChild>
                      <CloseButton />
                    </Drawer.CloseTrigger>
                  </Drawer.Content>
                </Drawer.Positioner>
              </Portal>
            </Drawer.Root>
          )} */}
        </Flex>
      </Flex>

      <Flex direction={{ base: "column", md: "row" }} flex={1}>
        {
          !isMobile && <SideNavigation w="350px" />
        }
        <Stack
          backgroundColor="#F5F5F5"
          overflowY="auto"
          flex={1}
        >
          {children}
          <FooterNavigation />
        </Stack>
      </Flex>
    </Stack>
  );
}
