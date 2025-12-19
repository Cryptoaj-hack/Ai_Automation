import { Module } from '@nestjs/common';
import { MetaConnectorService } from './meta-connector.service';
import { GoogleConnectorService } from './google-connector.service';
import { BingConnectorService } from './bing-connector.service';
import { LinkedInConnectorService } from './linkedin-connector.service';

@Module({
  providers: [
    MetaConnectorService,
    GoogleConnectorService,
    BingConnectorService,
    LinkedInConnectorService,
  ],
  exports: [
    MetaConnectorService,
    GoogleConnectorService,
    BingConnectorService,
    LinkedInConnectorService,
  ],
})
export class ConnectorsModule {}
