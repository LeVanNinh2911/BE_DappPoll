export interface User {
  id: number;
  privy_user_id: string;
  wallet_address: string;
  is_airdropped: boolean;
  tx_hash: string | null;
}