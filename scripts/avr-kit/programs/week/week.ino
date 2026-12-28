#include <avr/wdt.h>
extern volatile unsigned long timer0_millis;
// What nurb would add for the pretend run only: a pause tells the pretend world and returns at once.
void nurb_wait(unsigned long ms){ while (ms) { unsigned int p = ms > 60000UL ? 60000U : ms; GPIOR0 = p & 255; GPIOR1 = p >> 8; GPIOR2 = 1; cli(); timer0_millis += p; sei(); ms -= p; } }
#define delay nurb_wait
const int PUMP = 9; unsigned long said = 0, last = 0; int today = 0; unsigned long day = 0;
void setup(){ digitalWrite(PUMP, LOW); pinMode(PUMP, OUTPUT); wdt_enable(WDTO_8S); Serial.begin(115200); Serial.println(F("nurb rev=1a2b3c4d")); }
void loop(){
  int v = analogRead(A0); unsigned long now = millis();
  if (now - day > 86400000UL) { day = now; today = 0; }
  if (v > 600 && today < 6 && now - last > 600000UL) { digitalWrite(PUMP, HIGH); delay(2000); digitalWrite(PUMP, LOW); last = now; today++; }
  if (now - said > 10000) { said = now; Serial.print(F("nurb soil=")); Serial.println(v); }
  wdt_reset(); delay(1000);
}
