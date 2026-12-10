#include <Arduino.h>
#include "Node.hpp"
#include "nettest.hpp"
// #include "Network.hpp"

TestNet* net;
// Node* node;
void test_loop();

void setup() {
  Serial.begin(115200);
  delay(3000);
  net = new TestNet();
  // node = new Node();
  while (true)
    test_loop();
}


void test_loop() {
 while (not net->is_connected_to_server())
  {
    // Wifi connection
    if (not net->is_connected_on_wifi())
      net->connect_network();
    // server connection
    if (not net->connect_server(1)) {
      delay(5000);
    };
  }
  
  // Get messages from server
  uint8_t * rcv;
  while (rcv = net->read_message(10))
  {
    if (rcv != nullptr)
    {
      Serial.println(millis());
    }
  }
}


void loop() {}
//  while (not net->is_connected_to_server())
//   {
//     // Wifi connection
//     if (not net->is_connected_on_wifi())
//       net->connect_network();
//     // server connection
//     if (not net->connect_server(1)) {
//       delay(5000);
//     };
//   }
  
//   // Get messages from server
//   uint8_t * rcv;
//   bool to_show = false;
//   while (rcv = net->read_message(10))
//   {
//     int strip, led, color;
//     if (rcv != nullptr)
//     {
//       //printf("Message received\n");
//       //Serial.println(millis());
//       int num_colors, i, color_idx;
//       switch (static_cast<char>(rcv[0]))
//       {
//       case 'C': // Change color map
//         num_colors = net->msg_size / 3;
//         //node->change_color_map(num_colors, rcv+1);
//       break;

//       case 'L': // Light the panel leds (all 9)
//         strip = rcv[5];
//         led = rcv[6];
//         color = rcv[7];
//         //printf("Light %d %d %d \n", strip, led, color);
//         node->color_led(strip,led,color);
//         to_show = true;
//       break;

//       default:
//       break;
//       }
//     }
//   }

//   if (to_show)
//     node->show();
// }

