#include <Arduino.h>
#include <WiFi.h>

#include "config.h"



#ifndef TEST_H
#define TEST_H

class TestNet
{
public:
    config_t config;
    WiFiClient socket;

    TestNet(bool verbose = true) {
        WiFi.mode(WIFI_STA);
        WiFi.disconnect();
    };

    ~TestNet()
    {
        
    }

    bool is_connected_on_wifi()
    {
        return WiFi.status() == WL_CONNECTED;
    }

    bool connect_network(int max_attempts = 0)
    {
        int config_idx = 0;

        while (WiFi.status() != WL_CONNECTED)
        {
            // Get the config to test
            config_t config = configs[config_idx];
            Serial.printf("Try connection to %s.", config.ssid, config.password);
            // Try to connect
            WiFi.begin(config.ssid, config.password);

            // Wait while init packet exchanges
            int wait_loops = 10;
            while (wait_loops > 0 and WiFi.status() != WL_CONNECTED)
            {
                delay(500);
                Serial.print('.');
                wait_loops -= 1;
            }

            if (WiFi.status() != WL_CONNECTED)
            {
                int n = WiFi.scanNetworks();
                Serial.println(" networks found");
                for (int i = 0; i < n; ++i) {
                    // Print SSID and RSSI for each network found
                    Serial.print(i + 1);
                    Serial.print(": ");
                    Serial.print(WiFi.SSID(i));
                    Serial.print(" (");
                    Serial.print(WiFi.RSSI(i));
                    Serial.print(")");
                    Serial.println((WiFi.encryptionType(i) == WIFI_AUTH_OPEN)?" ":"*");
                    delay(10);
                }
            }

            // If not connected
            if (WiFi.status() != WL_CONNECTED)
            {
                Serial.println("");
                // Change the config to test
                config_idx = (config_idx + 1) % num_configs;
                // If all configs has been tested
                if (config_idx == 0)
                {
                    // Not checking max attempts on 0
                    if (max_attempts != 0)
                    {
                        // Return on connection failure
                        if (max_attempts == 1)
                            return false;
                        // Reduce the number of connection attempts.
                        max_attempts -= 1;
                    }
                }
            }
        }

        // Connection ok
        this->config = configs[config_idx];
        Serial.print(" Connected on ");
        Serial.println(WiFi.localIP());
        
        return true;
    };


    bool is_connected_to_server()
    {
        return this->socket.connected();
    }

    bool connect_server(int max_attempts = 0)
    {
        Serial.printf("Try to reach server %s:%i ", this->config.server_ip, this->config.server_port);
        this->socket.setNoDelay(true);
        while (!this->socket.connect(this->config.server_ip, this->config.server_port)) {
            Serial.print('.');
            
            if (max_attempts == 1)
            {
                Serial.println("\nServer not found. Abort");
                return false;
            }
            else if (max_attempts != 0)
            {
                max_attempts -= 1;
                delay(200);
            }
        }
        Serial.println();
        // Wait for the connection to be fully operational
        delay(500);

        return true;
    };


    /** Read the next message on the socket and return the buffer containing it.
     * Maximum message size is 255. Stop waiting for the message after time to wait ms
    */
    uint8_t * read_message(const unsigned long time_to_wait = 100ul)
    {
        unsigned long last_contact = millis();
        bool msg_over = false;
        int msg_size = 0;
        uint8_t buffer[256];
        int idx = 0;

        // Construct the message
        while (not msg_over)
        {
            // Waiting for the next bytes to arrive
            while (this->socket.available() == 0)
            {
                if (millis() - last_contact > time_to_wait)
                {
                    msg_size = 0;
                    return nullptr;
                }
            }

            // Dertermine the message size
            if (msg_size == 0) msg_size = this->socket.read();
            //this->socket.flush();

            // Read available bytes from the current message
            int bytes_to_read = min(msg_size, this->socket.available());
            this->socket.read(buffer + idx, bytes_to_read);
            idx += bytes_to_read;

            if (idx == msg_size)
                msg_over = true;
            last_contact = millis();
        }

        return buffer;
    };

};

#endif
