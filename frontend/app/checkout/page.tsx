"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ChevronLeft, MapPin, Phone, User, CreditCard,
  Truck, Wallet, Building2, CheckCircle2, Plus, AlertCircle
} from "lucide-react";
import { useCart } from "@/app/context/CartContext";
import { useAuth } from "@/app/context/AuthContext";
import { orderApi, paymentApi, formatPrice, type Address } from "@/app/lib/api";
import Image from "next/image";

const SHIPPING_FEE = 30000;
const SHIPPING_THRESHOLD = 500000;
type PaymentMethod = "cod" | "momo" | "vnpay";

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [placing, setPlacing] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [error, setError] = useState("");

  // New address form
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addrForm, setAddrForm] = useState({ receiverName: "", phone: "", address: "", isDefault: false });
  const [addrErrors, setAddrErrors] = useState<Record<string, string>>({});

  const shippingFee = totalPrice >= SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const finalTotal = totalPrice + shippingFee;

  useEffect(() => {
    if (!user) { router.push("/auth/login?redirect=/checkout"); return; }
    if (items.length === 0) { router.push("/cart"); return; }
  }, [user, items, router]);

  // Mock: no address API endpoint provided, so use inline form management
  const handleAddAddress = () => {
    const e: Record<string, string> = {};
    if (!addrForm.receiverName.trim()) e.receiverName = "Nhập tên người nhận";
    if (!addrForm.phone.match(/^(0[3|5|7|8|9])+([0-9]{8})$/)) e.phone = "Số điện thoại không hợp lệ";
    if (!addrForm.address.trim()) e.address = "Nhập địa chỉ";
    if (Object.keys(e).length > 0) { setAddrErrors(e); return; }

    const newAddr: Address = {
      _id: `local-${Date.now()}`,
      ...addrForm,
    };
    const updated = addrForm.isDefault
      ? [newAddr, ...addresses.map(a => ({ ...a, isDefault: false }))]
      : [...addresses, newAddr];
    setAddresses(updated);
    setSelectedAddressId(newAddr._id);
    setShowAddressForm(false);
    setAddrForm({ receiverName: "", phone: "", address: "", isDefault: false });
    setAddrErrors({});
  };

  const handlePlaceOrder = async () => {
    setError("");
    if (!selectedAddressId) { setError("Vui lòng chọn hoặc thêm địa chỉ giao hàng"); return; }
    setPlacing(true);
    try {
      const { orderId: newOrderId } = await orderApi.createFromCart({ addressId: selectedAddressId });
      setOrderId(newOrderId);

      if (paymentMethod === "vnpay") {
        const { payUrl } = await paymentApi.createVNPay(newOrderId);
        window.location.href = payUrl;
        return;
      }
      if (paymentMethod === "momo") {
        const { payUrl } = await paymentApi.createMomo(newOrderId);
        window.location.href = payUrl;
        return;
      }

      // COD
      await clearCart();
      setPlaced(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Đặt hàng thất bại. Thử lại!");
    } finally {
      setPlacing(false);
    }
  };

  const placeholders = ["/cake.jpg", "/cake1.jpg", "/cake2.jpg", "/cake3.jpg"];

  if (placed) return (
    <main className="min-h-screen flex items-center justify-center px-6 page-fade" style={{ background: "var(--background)" }}>
      <div className="text-center max-w-md">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 size={40} className="text-green-500" />
        </div>
        <h1 className="text-3xl font-bold text-gray-800 mb-3" style={{ fontFamily: "var(--font-heading)" }}>
          Đặt hàng thành công! 🎉
        </h1>
        <p className="text-gray-500 mb-2 text-sm">Mã đơn hàng: <span className="font-mono text-gray-700 font-semibold">{orderId}</span></p>
        <p className="text-gray-400 text-sm mb-8">Chúng tôi sẽ liên hệ xác nhận đơn hàng trong thời gian sớm nhất.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/orders" className="btn-gold px-6 py-3 rounded-xl text-sm font-semibold">Xem đơn hàng</Link>
          <Link href="/products" className="px-6 py-3 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:border-[#C8A96A] hover:text-[#C8A96A] transition">
            Tiếp tục mua sắm
          </Link>
        </div>
      </div>
    </main>
  );

  return (
    <main className="min-h-screen page-fade" style={{ background: "var(--background)" }}>
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-3">
          <Link href="/cart" className="text-gray-400 hover:text-[#C8A96A] transition"><ChevronLeft size={20} /></Link>
          <h1 className="text-xl font-bold text-gray-800" style={{ fontFamily: "var(--font-heading)" }}>Thanh toán</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left */}
          <div className="lg:col-span-2 space-y-6">
            {error && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3">
                <AlertCircle size={16} /> {error}
              </div>
            )}

            {/* Delivery address */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-gray-800 flex items-center gap-2"><MapPin size={16} className="text-[#C8A96A]" /> Địa chỉ giao hàng</h2>
                <button onClick={() => setShowAddressForm(!showAddressForm)}
                  className="text-xs text-[#C8A96A] font-medium flex items-center gap-1 hover:underline">
                  <Plus size={13} /> Thêm địa chỉ mới
                </button>
              </div>

              {/* Address list */}
              {addresses.length > 0 && (
                <div className="space-y-3 mb-4">
                  {addresses.map((addr) => (
                    <label key={addr._id} className={`flex items-start gap-3 p-3 rounded-xl border-2 cursor-pointer transition ${selectedAddressId === addr._id ? "border-[#C8A96A] bg-amber-50" : "border-gray-200 hover:border-gray-300"}`}>
                      <input type="radio" name="address" value={addr._id} checked={selectedAddressId === addr._id}
                        onChange={() => setSelectedAddressId(addr._id)} className="mt-1 accent-[#C8A96A]" />
                      <div className="text-sm">
                        <p className="font-semibold text-gray-800">{addr.receiverName} · {addr.phone}</p>
                        <p className="text-gray-500 mt-0.5">{addr.address}</p>
                        {addr.isDefault && <span className="text-xs text-[#C8A96A] font-medium">Mặc định</span>}
                      </div>
                    </label>
                  ))}
                </div>
              )}

              {/* Add address form */}
              {(showAddressForm || addresses.length === 0) && (
                <div className="border border-gray-200 rounded-xl p-4 space-y-3">
                  <p className="text-sm font-medium text-gray-700 mb-2">Thêm địa chỉ giao hàng</p>
                  {[
                    { key: "receiverName", label: "Tên người nhận", icon: <User size={14} />, placeholder: "Nguyễn Văn A" },
                    { key: "phone", label: "Số điện thoại", icon: <Phone size={14} />, placeholder: "0912345678" },
                    { key: "address", label: "Địa chỉ chi tiết", icon: <MapPin size={14} />, placeholder: "123 Đường ABC, Quận 1, TP.HCM" },
                  ].map(({ key, label, icon, placeholder }) => (
                    <div key={key}>
                      <div className={`flex items-center border rounded-xl px-3 py-2.5 transition ${addrErrors[key] ? "border-red-300" : "border-gray-200 focus-within:border-[#C8A96A]"}`}>
                        <span className="text-[#C8A96A] mr-2">{icon}</span>
                        <input type="text" placeholder={placeholder}
                          value={(addrForm as Record<string, string>)[key]}
                          onChange={(e) => { setAddrForm(p => ({ ...p, [key]: e.target.value })); setAddrErrors(p => ({ ...p, [key]: "" })); }}
                          className="w-full bg-transparent outline-none text-sm text-gray-800 placeholder:text-gray-400" />
                      </div>
                      {addrErrors[key] && <p className="text-red-500 text-xs mt-1">{addrErrors[key]}</p>}
                    </div>
                  ))}
                  <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                    <input type="checkbox" checked={addrForm.isDefault} onChange={(e) => setAddrForm(p => ({ ...p, isDefault: e.target.checked }))} className="accent-[#C8A96A]" />
                    Đặt làm địa chỉ mặc định
                  </label>
                  <button onClick={handleAddAddress} className="w-full btn-gold py-2.5 rounded-xl text-sm font-semibold">
                    Xác nhận địa chỉ
                  </button>
                </div>
              )}

              {addresses.length === 0 && !showAddressForm && (
                <p className="text-sm text-gray-400 text-center py-4">Chưa có địa chỉ. Vui lòng thêm địa chỉ giao hàng.</p>
              )}
            </div>

            {/* Payment */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><CreditCard size={16} className="text-[#C8A96A]" /> Phương thức thanh toán</h2>
              <div className="space-y-3">
                {([
                  { id: "cod", label: "Thanh toán khi nhận hàng (COD)", icon: <Truck size={18} />, desc: "Thanh toán bằng tiền mặt khi nhận hàng" },
                  { id: "momo", label: "Ví MoMo", icon: <Wallet size={18} />, desc: "Thanh toán qua ứng dụng MoMo" },
                  { id: "vnpay", label: "VNPay", icon: <Building2 size={18} />, desc: "Thẻ ngân hàng / QR Code VNPay" },
                ] as const).map((m) => (
                  <label key={m.id} className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition ${paymentMethod === m.id ? "border-[#C8A96A] bg-amber-50" : "border-gray-200 hover:border-gray-300"}`}>
                    <input type="radio" name="payment" value={m.id} checked={paymentMethod === m.id}
                      onChange={() => setPaymentMethod(m.id)} className="accent-[#C8A96A]" />
                    <span className={`${paymentMethod === m.id ? "text-[#C8A96A]" : "text-gray-400"}`}>{m.icon}</span>
                    <div>
                      <p className="text-sm font-semibold text-gray-800">{m.label}</p>
                      <p className="text-xs text-gray-400">{m.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Right – Summary */}
          <div className="h-fit sticky top-28">
            <div className="bg-white rounded-2xl p-6 shadow-sm space-y-5">
              <h2 className="font-bold text-gray-800" style={{ fontFamily: "var(--font-heading)" }}>Đơn hàng của bạn</h2>
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {items.map((item) => {
                  const name = item.product?.name || "Sản phẩm";
                  const idx = name.charCodeAt(0) % placeholders.length;
                  return (
                    <div key={item._id} className="flex items-center gap-3">
                      <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-amber-50 shrink-0">
                        <Image src={placeholders[idx]} alt={name} fill className="object-cover" />
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#C8A96A] text-white text-[9px] rounded-full flex items-center justify-center font-bold">
                          {item.quantity}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-800 truncate">{name}</p>
                        <p className="text-xs text-gray-400">{formatPrice(item.price)}</p>
                      </div>
                      <span className="text-xs font-semibold text-gray-700">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  );
                })}
              </div>
              <div className="border-t border-gray-100 pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Tạm tính</span>
                  <span>{formatPrice(totalPrice)}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Giao hàng</span>
                  <span className={shippingFee === 0 ? "text-green-500 font-medium" : ""}>{shippingFee === 0 ? "Miễn phí" : formatPrice(shippingFee)}</span>
                </div>
                <div className="flex justify-between font-bold text-gray-800 text-base pt-2 border-t border-gray-100">
                  <span>Tổng cộng</span>
                  <span className="text-[#C8A96A]">{formatPrice(finalTotal)}</span>
                </div>
              </div>
              <button onClick={handlePlaceOrder} disabled={placing || !selectedAddressId}
                className="w-full btn-gold py-3.5 rounded-xl text-sm font-semibold disabled:opacity-60 flex items-center justify-center gap-2">
                {placing ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Đang xử lý...</> :
                  paymentMethod === "cod" ? "Đặt hàng" : `Thanh toán ${paymentMethod === "vnpay" ? "VNPay" : "MoMo"}`}
              </button>
              <p className="text-xs text-gray-400 text-center">
                Bằng cách đặt hàng, bạn đồng ý với <span className="text-[#C8A96A] cursor-pointer">điều khoản dịch vụ</span> của chúng tôi.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
