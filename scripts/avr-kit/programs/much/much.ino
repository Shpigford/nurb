// Uses a lot of the compiler and the C library at once: fractions, long numbers, text, classes, interrupts, tables in flash.
#include <Wire.h>
#include <SPI.h>
#include <EEPROM.h>
#include <avr/sleep.h>
#include <util/crc16.h>
template <typename T, int N> class Ring { T v[N]; int at = 0; public: void put(T x) { v[at++ % N] = x; } T mean() const { T s = 0; for (T x : v) s += x; return s / N; } };
struct Shape { virtual float area() const = 0; };
struct Round : Shape { float r; Round(float r) : r(r) {} float area() const override { return PI * r * r; } };
struct Square : Shape { float a; Square(float a) : a(a) {} float area() const override { return a * a; } };
const float curve[] PROGMEM = {0.5, 1.25, 3.75, 9.0};
Ring<float, 8> ring; Ring<long, 5> longs; volatile uint16_t ticks = 0; uint64_t big = 1;
ISR(TIMER1_COMPA_vect) { ticks++; }
void setup() { Serial.begin(115200); Wire.begin(); SPI.begin(); TCCR1A = 0; TCCR1B = _BV(WGM12) | _BV(CS11); OCR1A = 19999; TIMSK1 = _BV(OCIE1A); }
void loop() {
  float x = analogRead(A0) / 1023.0 * 5.0; ring.put(sin(x) * exp(-x) + pow(x, 1.5)); longs.put(millis() / 7 * 13L % 1009);
  big = big * 6364136223846793005ULL + 1442695040888963407ULL; Round c(x); Square q(sqrt(x)); const Shape *s = ticks & 1 ? (Shape *)&c : &q;
  String t = String("a=") + String(s->area(), 3) + " l=" + longs.mean(); char b[24]; dtostrf(ring.mean(), 8, 3, b); snprintf_P(b + 9, 14, PSTR("%lu"), (unsigned long)(big >> 40));
  uint16_t crc = 0xffff; for (unsigned i = 0; i < t.length(); i++) crc = _crc16_update(crc, t[i]);
  EEPROM.update(crc % EEPROM.length(), crc); Serial.print(t); Serial.print(b); Serial.println(pgm_read_float(&curve[crc & 3]) * crc, 4);
  Wire.beginTransmission(0x3c); Wire.write(crc >> 8); Wire.endTransmission(); SPI.transfer(crc); set_sleep_mode(SLEEP_MODE_IDLE); sleep_mode();
}
