import { VietQrPayment } from "./vietqr-payment"

export default function VietQrPaymentDemo() {
  return (
    <VietQrPayment
      bankBin="970436"
      bankName="Vietcombank"
      account="0000000000"
      accountName="NGUYEN VAN A"
      amount={250000}
      note="Đơn hàng 1024"
    />
  )
}
