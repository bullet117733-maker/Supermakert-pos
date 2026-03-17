#!/usr/bin/env python3
"""
Supermarket POS - Receipt Printer Module
Handles thermal receipt printing functionality
"""

import os
import platform
import subprocess
from datetime import datetime
from database import db, Sale, SaleItem, Product

class ReceiptPrinter:
    def __init__(self, printer_name=None):
        self.printer_name = printer_name or self._detect_default_printer()
        self.receipt_width = 32  # Characters per line for thermal printer

    def _detect_default_printer(self):
        """Detect the default printer on the system"""
        system = platform.system()

        if system == "Windows":
            try:
                import win32print
                return win32print.GetDefaultPrinter()
            except ImportError:
                print("pywin32 not installed. Install with: pip install pywin32")
                return "Default Printer"
        elif system == "Linux":
            try:
                result = subprocess.run(['lpstat', '-d'], capture_output=True, text=True)
                if result.returncode == 0:
                    return result.stdout.strip().split(': ')[1]
            except FileNotFoundError:
                pass
        elif system == "Darwin":  # macOS
            try:
                result = subprocess.run(['lpstat', '-d'], capture_output=True, text=True)
                if result.returncode == 0:
                    return result.stdout.strip().split(': ')[1]
            except FileNotFoundError:
                pass

        return "Default Printer"

    def print_receipt(self, sale_id, print_copy=True):
        """Print a receipt for the given sale ID"""
        try:
            # Get sale data
            sale = Sale.query.get(sale_id)
            if not sale:
                raise ValueError(f"Sale with ID {sale_id} not found")

            # Generate receipt content
            receipt_content = self._generate_receipt_content(sale)

            # Print the receipt
            self._send_to_printer(receipt_content)

            if print_copy:
                # Print customer copy
                self._send_to_printer(receipt_content)

            return True

        except Exception as e:
            print(f"Error printing receipt: {e}")
            return False

    def _generate_receipt_content(self, sale):
        """Generate the receipt content as plain text"""
        lines = []

        # Header
        lines.append(self._center_text("SUPER MART"))
        lines.append(self._center_text("123 Main Street"))
        lines.append(self._center_text("City, State 12345"))
        lines.append(self._center_text("Phone: (555) 123-4567"))
        lines.append("")
        lines.append("-" * self.receipt_width)

        # Sale info
        lines.append(f"Sale ID: {sale.id}")
        lines.append(f"Date: {sale.created_at.strftime('%Y-%m-%d %H:%M:%S')}")
        lines.append(f"Payment: {sale.payment_method.upper()}")
        lines.append("")
        lines.append("-" * self.receipt_width)

        # Items header
        lines.append(f"{'Item':<20} {'Qty':>3} {'Price':>8}")
        lines.append("-" * self.receipt_width)

        # Items
        for item in sale.items:
            name = item.product.name[:18] + "..." if len(item.product.name) > 18 else item.product.name
            qty = str(item.quantity)
            price = f"${item.total_price:.2f}"
            lines.append(f"{name:<20} {qty:>3} {price:>8}")

        lines.append("-" * self.receipt_width)

        # Totals
        subtotal = sum(item.total_price for item in sale.items)
        tax_rate = 0.085  # 8.5%
        tax = subtotal * tax_rate
        total = subtotal + tax

        lines.append(f"{'Subtotal:':<24} ${subtotal:.2f}")
        lines.append(f"{'Tax (8.5%):':<24} ${tax:.2f}")
        lines.append(f"{'Total:':<24} ${total:.2f}")

        if sale.payment_method == 'cash':
            # For cash payments, show tendered and change
            lines.append("")
            lines.append("PAID BY CASH")
            # In a real system, you'd store tendered amount
            lines.append(f"{'Tendered:':<24} ${total:.2f}")
            lines.append(f"{'Change:':<24} $0.00")

        lines.append("")
        lines.append("-" * self.receipt_width)

        # Footer
        lines.append(self._center_text("Thank you for shopping!"))
        lines.append(self._center_text("Please come again"))
        lines.append("")
        lines.append(self._center_text(datetime.now().strftime("%Y-%m-%d %H:%M:%S")))
        lines.append("")
        lines.append("")
        lines.append("")

        return "\n".join(lines)

    def _center_text(self, text):
        """Center text within receipt width"""
        if len(text) >= self.receipt_width:
            return text
        padding = (self.receipt_width - len(text)) // 2
        return " " * padding + text

    def _send_to_printer(self, content):
        """Send content to the printer"""
        system = platform.system()

        if system == "Windows":
            self._print_windows(content)
        elif system in ["Linux", "Darwin"]:
            self._print_unix(content)
        else:
            print("Unsupported operating system for printing")
            print("Receipt content:")
            print(content)

    def _print_windows(self, content):
        """Print on Windows"""
        try:
            import win32print
            import win32ui

            # Get printer handle
            printer = win32print.OpenPrinter(self.printer_name)
            try:
                # Start print job
                job = win32print.StartDocPrinter(printer, 1, ("Receipt", None, "RAW"))
                try:
                    win32print.StartPagePrinter(printer)
                    win32print.WritePrinter(printer, content.encode('utf-8'))
                    win32print.EndPagePrinter(printer)
                finally:
                    win32print.EndDocPrinter(printer)
            finally:
                win32print.ClosePrinter(printer)

        except ImportError:
            print("pywin32 not installed. Install with: pip install pywin32")
            print("Receipt content:")
            print(content)
        except Exception as e:
            print(f"Error printing on Windows: {e}")
            print("Receipt content:")
            print(content)

    def _print_unix(self, content):
        """Print on Unix-like systems (Linux, macOS)"""
        try:
            # Use lp command
            process = subprocess.Popen(['lp', '-d', self.printer_name],
                                     stdin=subprocess.PIPE,
                                     stdout=subprocess.PIPE,
                                     stderr=subprocess.PIPE)
            stdout, stderr = process.communicate(input=content.encode('utf-8'))

            if process.returncode != 0:
                print(f"Printing failed: {stderr.decode()}")
                print("Receipt content:")
                print(content)
            else:
                print("Receipt sent to printer successfully")

        except FileNotFoundError:
            print("lp command not found. Install CUPS printing system.")
            print("Receipt content:")
            print(content)
        except Exception as e:
            print(f"Error printing on Unix: {e}")
            print("Receipt content:")
            print(content)

    def print_test_receipt(self):
        """Print a test receipt"""
        test_content = self._generate_test_content()
        self._send_to_printer(test_content)

    def _generate_test_content(self):
        """Generate test receipt content"""
        lines = []
        lines.append(self._center_text("TEST RECEIPT"))
        lines.append(self._center_text("Printer Test"))
        lines.append("")
        lines.append(f"Printer: {self.printer_name}")
        lines.append(f"Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        lines.append("")
        lines.append("If you can read this, your")
        lines.append("thermal printer is working!")
        lines.append("")
        lines.append("-" * self.receipt_width)
        lines.append("")
        lines.append("")

        return "\n".join(lines)

# Global printer instance
printer = ReceiptPrinter()

def print_receipt(sale_id):
    """Convenience function to print a receipt"""
    return printer.print_receipt(sale_id)

def test_printer():
    """Test the printer with a test receipt"""
    printer.print_test_receipt()

if __name__ == "__main__":
    # Test the printer
    test_printer()