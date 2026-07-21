import { Controller, Get, Post, Body, Param, UseGuards, Req } from "@nestjs/common";
import { ApiTags, ApiBearerAuth } from "@nestjs/swagger";
import { LeadsService } from "./leads.service";
import { CreateLeadDto } from "./dto/create-lead.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { PropertiesService } from "../properties/properties.service";

@ApiTags("Leads")
@Controller()
export class LeadsController {
  constructor(private leadsService: LeadsService, private propertiesService: PropertiesService) {}

  // Public: anyone can submit a lead (contact agent / post-property enquiry)
  @Post("leads")
  create(@Body() data: CreateLeadDto) {
    return this.leadsService.create(data);
  }

  // Every lead across every property the current user owns — powers the dashboard.
  // Declared before the ":propertyId" route below so it isn't shadowed.
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get("leads/mine")
  mine(@Req() req: any) {
    return this.leadsService.listForOwner(req.user.id);
  }

  // Only the property's owner (or an admin) can see who's interested in it.
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get("properties/:propertyId/leads")
  async listForProperty(@Param("propertyId") propertyId: string, @Req() req: any) {
    await this.propertiesService.assertOwnerOrAdmin(propertyId, req.user);
    return this.leadsService.listForProperty(propertyId);
  }
}
