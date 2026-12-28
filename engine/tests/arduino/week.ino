#include <avr/wdt.h>
#include "wiring.h"
unsigned long said = 0, last = 0, day = 0;
int today = 0;

void setup() {
  digitalWrite(PUMP_PIN, LOW);
  pinMode(PUMP_PIN, OUTPUT);
  wdt_enable(WDTO_8S);
  Serial.begin(115200);
}

void loop() {
  int v = analogRead(SOIL_PIN);
  unsigned long now = millis();
  if (now - day > 86400000UL) { day = now; today = 0; }
  if (v > 600 && today < 6 && now - last > 600000UL) {
    digitalWrite(PUMP_PIN, HIGH);
    delay(2000);
    digitalWrite(PUMP_PIN, LOW);
    last = now;
    today++;
  }
  if (now - said > 10000) {
    said = now;
    Serial.print(F("nurb soil="));
    Serial.println(v);
  }
  wdt_reset();
  delay(1000);
}
