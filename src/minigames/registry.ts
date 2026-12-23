// ComponentType types the shared MinigameProps contract stored in each registry entry.
import type { ComponentType } from "react";
// Shared input-mode and props unions keep every registered minigame interchangeable.
import type { MinigameInputMode, MinigameProps } from "../types";
// Twenty-five distinct hacking minigames mixing mouse, keyboard, and hybrid controls (alphabetized imports).
import { BinaryBurst } from "./BinaryBurst";
import { BitFlip } from "./BitFlip";
import { CaptchaSpoof } from "./CaptchaSpoof";
import { CipherSequence } from "./CipherSequence";
import { CipherShift } from "./CipherShift";
import { CircuitRotate } from "./CircuitRotate";
import { CredentialSwap } from "./CredentialSwap";
import { DeadDropRelay } from "./DeadDropRelay";
import { DroneDodge } from "./DroneDodge";
import { FirewallSlider } from "./FirewallSlider";
import { FrequencyDial } from "./FrequencyDial";
import { FuseBypass } from "./FuseBypass";
import { HexMatch } from "./HexMatch";
import { HexScroll } from "./HexScroll";
import { KeyMashHeat } from "./KeyMashHeat";
import { LaserTrim } from "./LaserTrim";
import { NodeTrace } from "./NodeTrace";
import { PacketCatch } from "./PacketCatch";
import { PortPurge } from "./PortPurge";
import { PortThrottle } from "./PortThrottle";
import { PulseRhythm } from "./PulseRhythm";
import { SignalLock } from "./SignalLock";
import { TerminalInject } from "./TerminalInject";
import { VaultOverride } from "./VaultOverride";
import { WireSplice } from "./WireSplice";

// Metadata and component entry for a single registered hacking stage.
export interface MinigameDefinition {
  component: ComponentType<MinigameProps>;
  errorCode: string;
  id: string;
  inputMode: MinigameInputMode;
  title: string;
}

// Ordered 25-stage heist playlist interleaving mouse, keyboard, and hybrid minigames for nonstop variety.
export const minigameRegistry: readonly MinigameDefinition[] = [
  {
    component: PortPurge,
    errorCode: "PORT_443_ROUTING",
    id: "port-purge",
    inputMode: "mouse",
    title: "Port Purge",
  },
  {
    component: SignalLock,
    errorCode: "AUTH_TOKEN_DRIFT",
    id: "signal-lock",
    inputMode: "keyboard",
    title: "Signal Lock",
  },
  {
    component: FrequencyDial,
    errorCode: "ERR_403_VAULT_LOCK",
    id: "frequency-dial",
    inputMode: "mouse",
    title: "Frequency Dial",
  },
  {
    component: CipherSequence,
    errorCode: "TLS_HANDSHAKE_TIMEOUT",
    id: "cipher-sequence",
    inputMode: "keyboard",
    title: "Cipher Sequence",
  },
  {
    component: VaultOverride,
    errorCode: "VAULT_ROOT_KEY",
    id: "vault-override",
    inputMode: "hybrid",
    title: "Vault Override",
  },
  {
    component: WireSplice,
    errorCode: "WIRE_BUS_SHORT",
    id: "wire-splice",
    inputMode: "mouse",
    title: "Wire Splice",
  },
  {
    component: TerminalInject,
    errorCode: "SQL_SYNTAX_BREACH",
    id: "terminal-inject",
    inputMode: "keyboard",
    title: "Terminal Inject",
  },
  {
    component: PacketCatch,
    errorCode: "UDP_PACKET_LOSS",
    id: "packet-catch",
    inputMode: "mouse",
    title: "Packet Catch",
  },
  {
    component: DeadDropRelay,
    errorCode: "PROXY_CHAIN_BREAK",
    id: "dead-drop-relay",
    inputMode: "hybrid",
    title: "Dead Drop Relay",
  },
  {
    component: BinaryBurst,
    errorCode: "BITSTREAM_DESYNC",
    id: "binary-burst",
    inputMode: "keyboard",
    title: "Binary Burst",
  },
  {
    component: HexMatch,
    errorCode: "MEM_PAGE_SCRAMBLE",
    id: "hex-match",
    inputMode: "mouse",
    title: "Hex Match",
  },
  {
    component: LaserTrim,
    errorCode: "OPTIC_BEAM_MISALIGN",
    id: "laser-trim",
    inputMode: "hybrid",
    title: "Laser Trim",
  },
  {
    component: CaptchaSpoof,
    errorCode: "BOT_CHALLENGE_429",
    id: "captcha-spoof",
    inputMode: "keyboard",
    title: "Captcha Spoof",
  },
  {
    component: FirewallSlider,
    errorCode: "FIREWALL_GAP_DRIFT",
    id: "firewall-slider",
    inputMode: "mouse",
    title: "Firewall Slider",
  },
  {
    component: CredentialSwap,
    errorCode: "JWT_SIGNING_MISMATCH",
    id: "credential-swap",
    inputMode: "hybrid",
    title: "Credential Swap",
  },
  {
    component: KeyMashHeat,
    errorCode: "CPU_THERMAL_LOCK",
    id: "key-mash-heat",
    inputMode: "keyboard",
    title: "Thermal Crank",
  },
  {
    component: NodeTrace,
    errorCode: "ROUTE_HOP_TRACE",
    id: "node-trace",
    inputMode: "mouse",
    title: "Node Trace",
  },
  {
    component: PortThrottle,
    errorCode: "BANDWIDTH_CAP_503",
    id: "port-throttle",
    inputMode: "hybrid",
    title: "Port Throttle",
  },
  {
    component: HexScroll,
    errorCode: "REGISTER_OFFSET_ERR",
    id: "hex-scroll",
    inputMode: "keyboard",
    title: "Register Dial",
  },
  {
    component: CircuitRotate,
    errorCode: "RELAY_GRID_DESYNC",
    id: "circuit-rotate",
    inputMode: "mouse",
    title: "Circuit Rotate",
  },
  {
    component: FuseBypass,
    errorCode: "POWER_BUS_TRIP",
    id: "fuse-bypass",
    inputMode: "hybrid",
    title: "Fuse Bypass",
  },
  {
    component: PulseRhythm,
    errorCode: "CLOCK_DRIFT_SYNC",
    id: "pulse-rhythm",
    inputMode: "keyboard",
    title: "Capacitor Sync",
  },
  {
    component: BitFlip,
    errorCode: "PARITY_BIT_CORRUPT",
    id: "bit-flip",
    inputMode: "mouse",
    title: "Bit Flip",
  },
  {
    component: CipherShift,
    errorCode: "CAESAR_OFFSET_KEY",
    id: "cipher-shift",
    inputMode: "keyboard",
    title: "Cipher Shift",
  },
  {
    component: DroneDodge,
    errorCode: "IDS_SCANNER_SWEEP",
    id: "drone-dodge",
    inputMode: "mouse",
    title: "Laser Dodge",
  },
];
